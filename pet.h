#ifndef MISO_PET_H
#define MISO_PET_H

#include <stdbool.h>
#include <math.h>

enum { PET_WIDTH = 160, PET_HEIGHT = 128, PET_COLS = 16 };
enum { PET_IDLE, PET_WALK, PET_RUN, PET_SWAT, PET_NAP, PET_ROWS };
enum { PET_LOOK = PET_ROWS, PET_TRACKING_ROWS };
enum { PET_WORK = PET_TRACKING_ROWS, PET_WORK_ROWS };
enum { PET_SNACK = PET_WORK_ROWS, PET_SHOULDERS, PET_SOCIAL_ROWS };
enum { PET_DESK_HELLO = PET_SOCIAL_ROWS, PET_GREETING_ROWS };
enum { PET_WORK_SECONDS = 10, PET_BREAK_SECONDS = 4,
       PET_WORK_CYCLE = PET_WORK_SECONDS + PET_BREAK_SECONDS };

typedef struct {
    double x, y;                 // top-left of the transparent window
    int row, col;
    bool left, bed, desk;
    double lift;                 // upward offset for a single picture
} PetFrame;

typedef struct {
    // Independent of gaze, which resets on hover, sleep and non-tracking art.
    double x, y, since, last_move;
    double dx, dy;               // last meaningful pointer movement
    int count;
    bool sampled, active, aiming, held;
} PetPointer;

typedef struct {
    int state, taps, effect_row;
    double since, x, y, offset_x, offset_y;
    double last_tap, remaining;
    bool placed, dropped;
} PetTouch;

typedef struct {
    double x, y;                 // centre in desktop points, positive Y down
    double target_x, target_y;   // destination after formation, pointer gap and display bounds
    double wx, wy, width, height;
    double speed, stride, rest, travel;
    double follow_speed;         // optional points/s at 1×, zero keeps the host's usual pace
    double pointer_x, pointer_y, look_time;
    int look_col;
    bool pointer_seen;
    bool started, left, moving, swat, edge, sleeping, working, corner_left;
    bool stays_awake;            // disable both Sleep Mode and idle naps
    int berth;                   // 1-based position, assigned when parking
    int scene;                    // positive animation row, -1 while in partner's window
    double together, scene_time;
    bool shoulders_next, manual_scene;
    PetPointer group_pointer;
    PetTouch touch;
} Pet;

// One spring for a short call, then a cadence of smaller bounds. Keep
// the time and contact frames identical across all three native hosts.
static inline int pet_bounds(const Pet *p, PetFrame start, double scale) {
    if (!p->started || !p->moving || scale <= 0) return 1;
    double dx = p->target_x - (start.x + PET_WIDTH * scale/2);
    double dy = p->target_y - (start.y + PET_HEIGHT * scale/2);
    return (int)fmax(1, round(hypot(dx, dy) / (210 * scale)));
}

static inline double pet_touchdown(int bounds) {
    return .52 + (bounds <= 1 ? .60 : .42 * bounds);
}

static inline bool pet_asleep(const Pet *p) {
    return !p->stays_awake && (p->sleeping || (!p->working && p->rest >= 12));
}

// Keep the chosen corner when switching directly between the bed and desk.
static inline void pet_corner_mode(Pet *p, int mode) {
    if (mode == PET_NAP && p->stays_awake) return;
    p->touch = (PetTouch){0};
    p->scene = 0;
    p->together = 0;
    if (!p->sleeping && !p->working) {
        p->corner_left = p->x < p->wx + p->width / 2;
        p->berth = 0;
    }
    p->sleeping = mode == PET_NAP;
    p->working = mode == PET_WORK;
    p->rest = p->speed = p->travel = 0;
    p->moving = p->swat = false;
    p->look_time = 0;
    p->pointer_seen = false;
}

static inline void pet_sleep(Pet *p, bool sleeping) {
    pet_corner_mode(p, sleeping ? PET_NAP : PET_IDLE);
}

static inline void pet_work(Pet *p, bool working) {
    pet_corner_mode(p, working ? PET_WORK : PET_IDLE);
}

// Each pair of work sessions has one snack and one shoulder stretch. Advancing
// the clock to the next break keeps the automatic and manual order identical.
static inline void pet_break(Pet *p) {
    if (!p->working || p->moving) return;
    double start = p->rest < PET_WORK_CYCLE ? 0 : PET_WORK_CYCLE;
    if (p->rest < start + PET_WORK_SECONDS) p->rest = start + PET_WORK_SECONDS;
}

// Older sprite sheets keep working through the optional break animations.
static inline int pet_work_col(const Pet *p) {
    return (int)(p->rest * 8) % PET_COLS;
}

static inline double pet_clamp(double value, double low, double high) {
    return fmin(high, fmax(low, value));
}

static inline double pet_phase(double cycles) {
    return cycles - floor(cycles);
}

// A set of right-facing cutouts doubles as a walk cycle. Hold its first
// picture whenever the pet stops. The host supplies 1 to PET_COLS pictures.
static inline int pet_picture_index(PetFrame frame, int count) {
    if (frame.row != PET_WALK && frame.row != PET_RUN) return 0;
    return frame.col * count / PET_COLS;
}

// Apply the optional sixth row after pet_tick. Hovering stops the chase, so
// gaze needs the actual pointer position, independent of the movement target.
static inline PetFrame pet_look(Pet *p, PetFrame frame, double dt,
                                double rawX, double rawY, double scale,
                                bool paused, bool enabled) {
    if (!enabled || p->sleeping || p->working || frame.row == PET_NAP) {
        p->pointer_seen = false;
        p->look_time = 0;
        return frame;
    }
    if (!paused) {
        bool active = p->look_time > 0;
        if (!p->pointer_seen || hypot(rawX - p->pointer_x, rawY - p->pointer_y) >= 1.5 * scale) {
            p->pointer_x = rawX;
            p->pointer_y = rawY;
            p->pointer_seen = true;
            p->look_time = 1.6;
        } else {
            p->look_time = fmax(0, p->look_time - fmax(0, dt));
        }

        if (frame.row == PET_IDLE && p->look_time > 0) {
            double dx = (rawX - p->x) * (frame.left ? -1 : 1);
            double dy = rawY - (p->y - 22 * scale);
            if (hypot(dx, dy) >= 3 * scale) {
                // Clockwise from right. Widen the current sector slightly so a
                // pointer on a boundary doesn't flicker between two frames.
                double sector = atan2(dy, dx) * PET_COLS / 6.283185307179586;
                if (sector < 0) sector += PET_COLS;
                double delta = fabs(sector - p->look_col);
                if (!active || fmin(delta, PET_COLS - delta) > 0.62)
                    p->look_col = (int)round(sector) % PET_COLS;
            }
        }
    }
    if (frame.row == PET_IDLE && p->look_time > 0) {
        frame.row = PET_LOOK;
        frame.col = p->look_col;
    }
    return frame;
}

// Group destinations are actual sprite centres. Solo pets leave room beside
// the pointer for their nose. Pace affects gait, never the animation clock.
static inline PetFrame pet_move(Pet *p, double dt, double px, double py,
                                double wx, double wy, double width, double height,
                                double scale, bool edge, bool paused, bool single_picture,
                                bool centre, double pace) {
    const bool corner = p->sleeping || p->working;
    // Keep the current display when paused or heading to the bed or desk.
    if ((!paused && !corner) || !p->started) {
        p->wx = wx; p->wy = wy;
        p->width = width; p->height = height;
        p->edge = edge;
    }
    const double hw = PET_WIDTH * scale / 2, hh = PET_HEIGHT * scale / 2;
    const double xmin = p->wx + hw, xmax = fmax(xmin, p->wx + p->width - hw);
    const double ymin = p->wy + hh, ymax = fmax(ymin, p->wy + p->height - hh);
    const double gap = 78 * scale;

    dt = pet_clamp(dt, 0, 0.08); // no teleport after system sleep
    if (!p->started) {
        p->started = true;
        p->x = px + (px < wx + width / 2 ? 310 : -310) * scale;
        p->y = ymax;
    }

    p->x = pet_clamp(p->x, xmin, xmax);
    p->y = p->edge && !corner ? ymax : pet_clamp(p->y, ymin, ymax);

    if (!paused) {
        // Keep the nose beside the pointer. Hysteresis prevents repeated flips
        // when the pointer passes over the middle of the cat.
        if (!corner && fabs(px - p->x) > 20 * scale) p->left = px < p->x;
        // Let the pointer pass the pet on a reversal before giving chase.
        double tx = pet_clamp(centre ? px : pet_clamp(p->x, px-gap, px+gap), xmin, xmax);
        double ty = edge ? ymax : pet_clamp(centre ? py : py + 10 * scale, ymin, ymax);
        if (corner) {
            tx = p->corner_left ? xmin : xmax;
            ty = ymax;
            if (p->berth > 0) {
                // Use both corners first, then work inward. Wrap above a full row.
                int columns = (int)fmax(1, floor(p->width / (2*hw)));
                int cell = (p->berth - 1) % columns;
                tx = cell % 2 ? xmax - (cell / 2)*2*hw : xmin + (cell / 2)*2*hw;
                ty = fmax(ymin, ymax - ((p->berth - 1) / columns)*2*hh);
            }
            if (p->touch.placed) { tx = p->x; ty = p->y; }
            p->left = p->corner_left;
        }
        p->target_x = tx;
        p->target_y = ty;
        double dx = tx - p->x, dy = ty - p->y, d = hypot(dx, dy);

        if (d > (p->moving || corner || centre ? 1 : 13) * scale) {
            // Brake to a stop using the distance left. Animate by distance
            // travelled so paw speed is independent of the host's timer.
            // Ease out of a boost even if the walking speed limit returned
            // mid-trip. The remaining distance still governs final braking.
            double limit = 570 * pace * scale;
            if (p->follow_speed > 0 && !corner)
                limit = fmax(p->follow_speed * scale, p->speed - 1700 * scale * dt);
            double goal = fmin(limit, sqrt(2 * 1700 * scale * d));
            double acceleration = p->follow_speed >= 570 && !corner ? 3800 : 1850 * pace;
            p->speed = fmin(goal, p->speed + acceleration * scale * dt);
            double step = fmin(d, p->speed * dt);
            p->x += dx * step / d;
            p->y += dy * step / d;
            p->travel += step / scale;
            double stride_length = scale * (p->speed > 265 * scale ? 146 : 76);
            p->stride = pet_phase(p->stride + step / stride_length);
            p->moving = true;
            p->rest = 0;
        } else {
            if (p->moving) p->swat = !corner && p->travel > 90;
            if (corner) {
                p->x = tx; p->y = ty;
                p->left = p->sleeping && !p->corner_left; // the desk always faces right
            }
            p->travel = p->speed = 0;
            p->moving = false;
            p->rest += dt;
            if (p->working && p->rest >= 2 * PET_WORK_CYCLE) p->rest -= 2 * PET_WORK_CYCLE;
        }
    }

    int row = PET_IDLE;
    double phase = p->rest / 3.2, lift = 0;
    if (p->moving) {
        row = p->speed > 265 * scale ? PET_RUN : PET_WALK;
        phase = p->stride;
        if (single_picture) lift = 5 * scale * fabs(sin(phase * 6.283185307179586));
    } else if (p->working) {
        bool second = p->rest >= PET_WORK_CYCLE;
        double elapsed = p->rest - (second ? PET_WORK_CYCLE : 0) - PET_WORK_SECONDS;
        if (elapsed >= 0) {
            row = second ? PET_SHOULDERS : PET_SNACK;
            phase = elapsed / PET_BREAK_SECONDS;
        } else {
            row = PET_WORK;
            phase = (double)pet_work_col(p) / PET_COLS;
        }
    } else if (p->swat && p->rest < 0.8) {
        row = PET_SWAT;
        phase = p->rest / 0.8;
    } else if (pet_asleep(p)) {
        row = PET_NAP;
        phase = (p->sleeping ? p->rest : p->rest - 12) / 3.2;
    }

    return (PetFrame){.x = round(p->x - hw), .y = round(p->y - hh),
                      .row = row, .col = (int)(pet_phase(phase) * PET_COLS),
                      .left = p->left, .bed = p->sleeping && row == PET_NAP,
                      .desk = p->working && !p->moving, .lift = lift};
}

// Both hosts supply the work area of the display containing the pointer.
// A zero-initialized Pet is ready to use. dt is elapsed monotonic time in seconds.
static inline PetFrame pet_tick(Pet *p, double dt, double px, double py,
                                double wx, double wy, double width, double height,
                                double scale, bool edge, bool paused, bool single_picture) {
    return pet_move(p, dt, px, py, wx, wy, width, height, scale, edge, paused,
                    single_picture, false, 1);
}
#endif
