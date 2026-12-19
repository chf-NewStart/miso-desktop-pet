#ifndef MISO_GESTURE_H
#define MISO_GESTURE_H

#include "pet.h"

enum { PET_NONE, PET_WAIT, PET_DRAG, PET_TAP, PET_HOLD, PET_DROP };
enum { PET_EFFECT_COLS = PET_COLS, PET_EFFECT_ROWS = 9 };
#define PET_HOLD_SECONDS 0.4
#define PET_PAT_SECONDS 1.2

// Hosts supply monotonic seconds and desktop points (Y increases downward).
// Only the window that received the down event can finish a gesture.
static inline void pet_press_begin(Pet *p, double now, double x, double y) {
    PetTouch *t = &p->touch;
    t->state = PET_WAIT;
    t->since = now;
    t->x = x; t->y = y;
    t->offset_x = p->x - x;
    t->offset_y = p->y - y;
}

static inline void pet_press_cancel(Pet *p) {
    p->touch.dropped = p->touch.state == PET_DRAG;
    p->touch.state = PET_NONE;
}

static inline int pet_press_update(Pet *p, double now, double x, double y, bool released) {
    PetTouch *t = &p->touch;
    if (t->state == PET_NONE) return PET_NONE;
    if (t->state == PET_WAIT) {
        // Small trackpad jitter is still a pat. Once dragging, even returning
        // to the press point cannot turn the gesture into a hold or a tap.
        if (hypot(x - t->x, y - t->y) >= 6) {
            t->state = PET_DRAG;
            t->remaining = 0;
        } else if (now >= t->since + PET_HOLD_SECONDS) {
            t->state = PET_NONE;
            return PET_HOLD;
        }
    }
    if (!released) return t->state;
    if (t->state == PET_DRAG) {
        pet_press_cancel(p);
        return PET_DROP;
    }
    t->state = PET_NONE;
    t->taps = t->taps && now >= t->last_tap && now - t->last_tap < .85
        ? (t->taps < 3 ? t->taps + 1 : 3) : 1;
    t->last_tap = now;
    t->remaining = PET_PAT_SECONDS;
    bool asleep = p->sleeping || (!p->working && p->rest >= 12);
    t->effect_row = (asleep ? 6 : p->working ? 3 : 0) + t->taps - 1;
    p->swat = false;
    if (!p->working && !asleep) p->rest = 0;
    return PET_TAP;
}

static inline void pet_drag_to(Pet *p, double x, double y, double wx, double wy,
                               double width, double height, double scale) {
    double hw = PET_WIDTH*scale/2, hh = PET_HEIGHT*scale/2;
    p->wx = wx; p->wy = wy; p->width = width; p->height = height;
    p->x = pet_clamp(x + p->touch.offset_x, wx + hw, fmax(wx + hw, wx + width - hw));
    p->y = pet_clamp(y + p->touch.offset_y, wy + hh, fmax(wy + hh, wy + height - hh));
    p->touch.placed = p->working || p->sleeping;
    if (!p->touch.placed) {
        if (p->edge) p->y = fmax(wy + hh, wy + height - hh);
        p->rest = 0;
    }
    p->speed = p->travel = p->together = 0;
    p->swat = p->moving = false;
}

// The artwork underneath still determines which pixels accept a click.
static inline int pet_effect(const Pet *p) {
    if (p->touch.remaining <= 0) return -1;
    double progress = 1 - p->touch.remaining / PET_PAT_SECONDS;
    int col = (int)pet_clamp(progress * PET_EFFECT_COLS, 0, PET_EFFECT_COLS-1);
    return p->touch.effect_row * PET_EFFECT_COLS + col;
}

// The bed stays on the ground as the pet nestles into its pillow.
static inline double pet_snuggle(const Pet *p) {
    int effect = pet_effect(p);
    if (!p->sleeping || effect < 0) return 0;
    double s = sin(3.14159265 * (effect % PET_EFFECT_COLS) / (PET_EFFECT_COLS - 1));
    return 3 * s * s;
}

static inline PetFrame pet_reaction_frame(const Pet *p, PetFrame f, int rows) {
    int effect = pet_effect(p);
    if (effect < 0 || p->scene || f.row >= PET_SNACK) return f;
    int col = effect % PET_EFFECT_COLS;
    if (f.row == PET_NAP) {
        // Settle back against the pillow, without changing sleep mode.
        f.col = (f.col + (int)(5 * sin(3.14159265 * col / 15))) % PET_COLS;
    } else if (f.desk) {
        if (rows >= PET_GREETING_ROWS) {
            f.row = PET_DESK_HELLO;
            f.col = col;
        } else if (rows < PET_WORK_ROWS) {
            f.row = PET_SWAT;
            f.col = col;
        }
    } else if (!p->moving && !p->working && !p->sleeping) {
        f.row = PET_SWAT;
        f.col = col;
    }
    return f;
}
#endif
