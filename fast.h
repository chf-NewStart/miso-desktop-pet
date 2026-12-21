#ifndef MISO_FAST_H
#define MISO_FAST_H

#include "pet.h"
#include <math.h>
#include <stdbool.h>
#include <string.h>

// Screen coordinates sampled once per animation tick, up to 60 Hz.
enum { WIGGLE_SAMPLES = 32 };
typedef struct {
    double x, y, time;
    unsigned parked;
} WiggleSample;

typedef struct {
    WiggleSample history[WIGGLE_SAMPLES];
    int count;
    double clock, ready, last_move, last_x, last_y;
    double x, y, radius;
    unsigned parked;
    bool locked, targeting;
} Wiggle;

static inline double wiggle_dot(double dx, double dy, WiggleSample from, WiggleSample to) {
    return dx * (to.x - from.x) + dy * (to.y - from.y);
}

// A -> B -> C -> D. Project each stroke onto the initial axis and
// require two turns of at least 120 degrees, just as on Mac.
static inline bool wiggle_match(Wiggle *s, WiggleSample d) {
    const double leg = 55;
    const WiggleSample *h = s->history;
    for (int k = s->count - 2; k >= 2; --k) {
        WiggleSample c = h[k];
        double third = hypot(d.x - c.x, d.y - c.y);
        if (third < leg) continue;
        for (int j = k - 1; j >= 1; --j) {
            WiggleSample b = h[j];
            double bx = c.x - b.x, by = c.y - b.y;
            double second = hypot(bx, by);
            if (second < leg || wiggle_dot(bx, by, c, d) > -.5 * second * third + 1e-8) continue;
            for (int i = j - 1; i >= 0; --i) {
                double ax = b.x - h[i].x, ay = b.y - h[i].y;
                double first = hypot(ax, ay);
                if (first < leg || wiggle_dot(ax, ay, b, c) > -first * fmax(leg, .5 * second) + 1e-8 ||
                    wiggle_dot(ax, ay, c, d) < first * leg - 1e-8) continue;
                // Both neighbors must confirm the extremum so a wide
                // wiggle stays centered even near the end of a stroke.
                if (wiggle_dot(ax, ay, h[j-1], b) < 0 || wiggle_dot(ax, ay, b, h[j+1]) > 0 ||
                    wiggle_dot(ax, ay, h[k-1], c) > 0 || wiggle_dot(ax, ay, c, h[k+1]) < 0) continue;
                s->x = (b.x + c.x) / 2;
                s->y = (b.y + c.y) / 2;
                s->radius = fmax(second / 2, hypot(d.x - s->x, d.y - s->y)) + 48;
                s->parked = h[i].parked;
                return true;
            }
        }
    }
    return false;
}

static inline bool pointer_wiggle(Wiggle *s, double x, double y, double dt, bool enabled, unsigned parked) {
    const double window = .45;
    if (!enabled || dt <= 0 || dt > window) {
        *s = (Wiggle){0};
        if (!enabled) return false;
    }
    s->clock += dt;
    bool away = s->locked && hypot(x - s->x, y - s->y) > s->radius;
    if (away || hypot(x - s->last_x, y - s->last_y) >= 4) {
        s->last_x = x;
        s->last_y = y;
        s->last_move = s->clock;
        if (!s->locked || away) s->targeting = false;
    }
    if (s->locked) {
        if (!away && s->clock - s->last_move < .20 - 1e-8) return false;
        s->locked = false;
        s->count = 0;
    }
    WiggleSample *h = s->history;
    int skip = s->count == WIGGLE_SAMPLES ? 1 : 0;
    while (skip < s->count && s->clock - h[skip].time > window + 1e-8) ++skip;
    if (skip) {
        s->count -= skip;
        memmove(h, h + skip, (size_t)s->count * sizeof *h);
    }
    if (s->count && h[s->count-1].x == x && h[s->count-1].y == y) --s->count;
    WiggleSample d = {x, y, s->clock, parked};
    h[s->count++] = d;
    if (!wiggle_match(s, d)) return false;
    if (s->clock + 1e-8 < s->ready) {
        // Consume this attempt without requiring a second pause.
        h[0] = d;
        s->count = 1;
        return false;
    }
    s->locked = s->targeting = true;
    s->last_x = x;
    s->last_y = y;
    s->last_move = s->clock;
    s->ready = s->clock + 2;
    return true;
}

typedef enum { FAST_NONE, FAST_SKATE, FAST_LEAP, FAST_RIDE, FAST_SWIM, FAST_BOX } FastKind;
enum { SHEET_BASE, SHEET_SPECIAL, SHEET_CHIBI };

typedef struct {
    FastKind kind;
    bool active, left, roll;
    double elapsed, guard, x, y;
    int bounds;
} FastState;

// Hold the visible sprite at its starting point during the wind-up, then
// ease it toward the current physics position, even across display changes.
static inline void fast_catch_up(const FastState *s, const Pet *p, PetFrame *f,
                                 double scale, double t, double lift) {
    double x = pet_clamp(s->x, p->wx, p->wx + p->width - PET_WIDTH * scale);
    double y = p->edge ? f->y : pet_clamp(s->y, p->wy, p->wy + p->height - PET_HEIGHT * scale);
    double ease = t*t*(3 - 2*t);
    if (s->kind == FAST_LEAP && s->bounds > 1) {
        double step = pet_phase(t * s->bounds);
        ease = t + .32 * (step*step*(3-2*step) - step) / s->bounds;
    }
    f->x = round(x + ease * (f->x - x));
    f->y = round(fmax(p->wy, y + ease * (f->y - y) - lift));
}

// Call after advancing the pet. The host owns bounce, the travel speed
// limit and the choice of whether to enter Fast mode. A zero dt holds time.
static inline int fast_pose(FastState *s, Pet *p, PetFrame *f, double dt, double scale,
                            bool rush, bool roll, bool parked) {
    if (s->kind == FAST_NONE || f->bed || f->desk || f->row == PET_NAP ||
        p->sleeping || p->working || p->scene) {
        s->active = false;
        return SHEET_BASE;
    }
    dt = pet_clamp(dt, 0, .08);
    double previous = s->elapsed;
    if (rush) {
        if (!p->moving && p->group_pointer.active && fabs(p->group_pointer.x - p->x) > 8 * scale)
            f->left = p->group_pointer.x < p->x;
        s->active = s->kind != FAST_RIDE || parked;
        s->elapsed = s->guard = 0;
        s->left = f->left;
        s->roll = roll;
        if (s->kind == FAST_LEAP) s->bounds = pet_bounds(p, *f, scale);
        s->x = f->x;
        s->y = f->y;
    } else if (s->active) {
        s->elapsed += dt;
    }
    const double time = s->elapsed + 1e-8;
    bool fast = p->follow_speed >= 570 || rush;
    if (!fast && f->row == PET_RUN) f->row = PET_WALK;

    if (s->kind == FAST_LEAP) {
        double landing = pet_touchdown(s->bounds);
        if (s->active && time < landing + .57) {
            f->left = s->left;
            if (time < .52) {
                f->row = 0;
                f->col = (int)(time * PET_COLS / .52);
                fast_catch_up(s, p, f, scale, 0, 0);
            } else if (time < landing) {
                // At takeoff the hidden anchor advances to the resolved
                // destination. Only the visible sprite traces the arc.
                if (previous + 1e-8 < .52 && p->started && p->moving) {
                    p->x = p->target_x;
                    p->y = p->target_y;
                    p->moving = p->swat = false;
                    p->speed = p->travel = 0;
                    f->x = round(p->x - PET_WIDTH * scale / 2);
                    f->y = round(p->y - PET_HEIGHT * scale / 2);
                }
                double t = (time - .52) / (landing - .52);
                double phase = pet_phase(t * s->bounds);
                f->row = 1;
                f->col = (int)(phase * PET_COLS);
                fast_catch_up(s, p, f, scale, t, (s->bounds == 1 ? 40 : 25) * scale * 4*phase*(1-phase));
            } else {
                f->row = 2;
                f->col = (int)((time - landing) * PET_COLS / .57);
            }
            return SHEET_SPECIAL;
        }
        s->active = false;
        if (f->row > PET_RUN) {
            f->row = PET_IDLE;
            f->col = (int)(pet_phase(p->rest / 3.2) * PET_COLS);
        }
        return SHEET_CHIBI;
    }

    if (s->kind == FAST_RIDE) {
        if (s->active && time < .48) {
            f->row = 0;
            f->col = (int)(time * PET_COLS / .48);
            f->left = s->left;
            fast_catch_up(s, p, f, scale, fmax(0, (time - .18) / .30), 0);
            return SHEET_SPECIAL;
        }
        s->active = false;
        if (f->row == PET_WALK || f->row == PET_RUN) {
            f->row = fast ? PET_RUN : PET_WALK;
            if (fast) f->col = (int)(pet_phase(p->travel / 140) * PET_COLS);
        }
        return SHEET_BASE;
    }

    if (s->kind == FAST_SKATE && s->active) {
        int frame = (int)(time * 25);
        if (frame < 48 || (fast && p->moving)) {
            if (frame < 8 && p->moving) s->left = f->left;
            if (frame < 40 || !p->moving) f->left = s->left;
            int index = frame < 8 ? frame : frame < 40 ? frame + 8 : p->moving ? 8 + (frame - 40) % 8 : 47;
            f->row = index / PET_COLS;
            f->col = index % PET_COLS;
            return SHEET_SPECIAL;
        }
        s->active = false;
    }

    if (s->kind == FAST_SWIM && s->active) {
        // Finish the current stroke even when the physics stops early.
        if (time >= .90) {
            s->elapsed = fmax(0, s->elapsed - .90);
            s->active = fast && p->moving;
        }
        if (s->active) {
            if (p->moving && dt > 0) s->left = f->left;
            f->left = s->left;
            f->row = PET_RUN;
            f->col = (int)(s->elapsed * PET_COLS / .90 + 1e-8);
            return SHEET_BASE;
        }
    }

    if (s->kind == FAST_BOX && s->active) {
        const double intro = s->roll ? .60 : 7.0 / PET_COLS, dash = 6.0 / PET_COLS;
        if (time >= intro + dash && dt > 0) {
            if (p->moving && !fast) s->active = false;
            else if (!p->moving && !s->guard) {
                s->guard = s->elapsed;
                p->swat = false;
            }
            if (s->guard && time >= s->guard + 3.0 / PET_COLS) s->active = false;
        }
        if (s->active) {
            if (time >= intro && p->moving && dt > 0) s->left = f->left;
            f->left = s->left;
            f->row = PET_RUN;
            if (time < intro + dash) {
                double t = fmax(0, (time - intro) / dash);
                if (s->roll) t = .4 * fmin(1, time / intro) + .6 * t;
                fast_catch_up(s, p, f, scale, t, 0);
            }
            if (time < intro && s->roll) {
                f->row = 0;
                f->col = (int)(time * PET_COLS / intro);
                return SHEET_SPECIAL;
            }
            if (time < intro) f->col = (int)(time * PET_COLS);
            else if (s->guard) f->col = 13 + (int)((time - s->guard) * PET_COLS);
            else f->col = 7 + (int)((time - intro) * PET_COLS) % 6;
            return SHEET_BASE;
        }
    }
    if ((s->kind == FAST_BOX || s->kind == FAST_SWIM) && f->row == PET_RUN) f->row = PET_WALK;
    return SHEET_BASE;
}

// Deterministic checks for --smoke-test. No desktop or input devices needed.
static inline bool wiggle_test(void) {
    Wiggle s = {0};
    for (int i = 0; i < 4; ++i)
        if (pointer_wiggle(&s, 200 + (i%2)*33, 200 + (i%2)*44, .15, true, i == 0) != (i == 3))
            return false;
    if (!s.parked || !s.targeting || s.x != 216.5 || s.y != 222) return false;
    for (int i = 0; i < 100; ++i)
        if (pointer_wiggle(&s, 200 + (i%2)*80, 200, .03, true, false)) return false;
    if (!s.locked || !s.targeting) return false;
    for (int i = 0; i < 4; ++i)
        if (pointer_wiggle(&s, 800, 200 + (i%2)*60, .1, true, false) != (i == 3)) return false;
    if (!s.targeting || s.parked || s.x != 800 || s.y != 230) return false;
    for (int i = 0; i < 45; ++i)
        if (pointer_wiggle(&s, 800, 260, .03, true, false)) return false;
    for (int i = 1; i <= 3; ++i)
        if (pointer_wiggle(&s, 800, 260 - (i%2)*60, .1, true, false)) return false;
    if (s.locked || pointer_wiggle(&s, 800, 200, .12, true, false)) return false;
    for (int i = 1; i <= 3; ++i)
        if (pointer_wiggle(&s, 800, 200 + (i%2)*60, .1, true, false) != (i == 3)) return false;
    if (pointer_wiggle(&s, 0, 0, .02, false, false) || s.targeting || s.count) return false;
    for (int i = 0; i < 32; ++i)
        if (pointer_wiggle(&s, (i%2)*54, 0, .04, true, false)) return false;
    return true;
}

#endif
