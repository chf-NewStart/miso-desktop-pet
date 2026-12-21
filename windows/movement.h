#ifndef MISO_WINDOWS_MOVEMENT_H
#define MISO_WINDOWS_MOVEMENT_H

#include <stdlib.h>
#include "../gesture.h"
#include "../fast.h"
#include "resources.h"

typedef struct {
    Wiggle wiggle;
    FastState trick;
    double bounce;
    bool boost;
    bool near_call;
} Movement;

static FastKind trick_kind(int id) {
    switch (id) {
        case ITTISAK: return FAST_SKATE;
        case SARDAAR: return FAST_LEAP;
        case NASSER: return FAST_RIDE;
        case HUSAM: return FAST_SWIM;
        case HOUFU: return FAST_BOX;
        default: return FAST_NONE;
    }
}

static int special_sheet(int id) {
    switch (id) {
        case ITTISAK: return SKATE;
        case SARDAAR: return LEAP;
        case NASSER: return ENGINE;
        case HOUFU: return ROLL;
        default: return id;
    }
}

static PetFrame movement_tick(Movement *m, Pet *p, int character, int rows, int *sheet,
                              double dt, double x, double y, double wx, double wy,
                              double width, double height, double scale,
                              bool fast, bool edge, bool paused, bool hover, bool mouse_down) {
    const double raw_x = x, raw_y = y;
    bool parked = p->sleeping || p->working;
    bool special = trick_kind(character) != FAST_NONE;
    bool held = p->touch.state != PET_NONE;
    bool allowed = fast && special && !parked && !held && !p->touch.remaining;
    bool finish = mouse_down && !held && (m->trick.active || m->bounce > 0 || m->boost > 0);
    bool frozen = paused || held || (mouse_down && !finish && !parked);
    bool changed = p->wx != wx || p->wy != wy || p->width != width || p->height != height;
    bool call = pointer_wiggle(&m->wiggle, x, y, dt, allowed && !changed && !mouse_down && !paused, !p->moving);
    dt = frozen ? 0 : pet_clamp(dt, 0, .08);
    if (!allowed) *m = (Movement){0};
    m->trick.kind = trick_kind(character);
    if (m->trick.active && m->trick.kind == FAST_LEAP) call = false;
    if (call) {
        m->near_call = hypot(m->wiggle.x - p->x, edge ? 0 : m->wiggle.y - p->y) <= 98 * scale;
        m->bounce = m->near_call ? .36 : 0;
        m->boost = !m->near_call;
        if (m->near_call) { p->rest = 0; p->swat = false; }
    }
    bool rush = call && !m->near_call;
    bool landing = m->trick.kind == FAST_LEAP && m->trick.active && m->trick.elapsed + 1e-8 >= pet_touchdown(m->trick.bounds);
    if (allowed && !call && (m->boost || (m->trick.active && m->trick.kind == FAST_LEAP))) finish = true;
    bool hold = landing || m->bounce > 0 || (m->near_call && m->wiggle.targeting) ||
                (!m->wiggle.targeting && !finish && (hover || p->touch.remaining > 0));
    if (m->wiggle.targeting) { x = m->wiggle.x; y = m->wiggle.y; }
    bool centre = false;
    if (finish) {
        wx = p->wx; wy = p->wy; width = p->width; height = p->height;
        x = p->target_x; y = p->target_y;
        centre = true;
    }
    if (!parked && hold) { x = p->x; y = p->y; centre = true; }
    p->follow_speed = special && !parked ? (m->boost > 0 ? 570 : 195) : 0;
    PetFrame f = pet_move(p, dt, x, y, wx, wy, width, height, scale, edge, frozen, false, centre, 1);
    f = pet_look(p, f, dt, raw_x, raw_y, scale, frozen, rows >= PET_TRACKING_ROWS);
    f = pet_reaction_frame(p, f, rows);
    if (f.desk && f.row >= PET_SNACK && rows < PET_SOCIAL_ROWS) {
        f.row = PET_WORK;
        f.col = pet_work_col(p);
    }
    if (f.desk && f.row == PET_WORK && rows < PET_WORK_ROWS) f.row = PET_IDLE;
    if (!rush && !p->moving) m->boost = false;
    if (m->bounce > 0) {
        m->bounce = fmax(0, m->bounce - dt);
        double t = m->bounce / .36;
        f.y = round(fmax(p->wy, f.y - 40 * scale * t * (1 - t)));
        f.row = PET_IDLE;
    }
    *sheet = character;
    if (allowed) {
        bool roll = rush && character == HOUFU && rand() < (RAND_MAX + 1.0)/5;
        int image = fast_pose(&m->trick, p, &f, dt, scale, rush, roll, !!m->wiggle.parked);
        if (image == SHEET_CHIBI) *sheet = CHIBI;
        if (image == SHEET_SPECIAL) *sheet = special_sheet(character);
    } else if (!parked && special && f.row == PET_RUN) f.row = PET_WALK;
    return f;
}

#endif
