#include <assert.h>
#include <stdio.h>
#include "../fast.h"

static void gesture(void) {
    assert(wiggle_test());
    Wiggle s = {0};
    int hits = 0;
    for (int i = 0; i < 240; ++i) {
        double x = 320 + 120 * cos(i * 3.141592653589793 / 6);
        hits += pointer_wiggle(&s, x, 250, 1.0/60, true, 1u << 4);
    }
    assert(hits == 1 && s.locked && s.targeting && s.parked == (1u << 4));
    assert(fabs(s.x - 320) < .01 && fabs(s.radius - 168) < .01);
    for (int i = 1; i <= 150; ++i)
        assert(!pointer_wiggle(&s, 440 + 6*i, 250, 1.0/60, true, 0));
    assert(!s.locked && !s.targeting);
    for (int i = 1; i <= 3; ++i)
        assert(pointer_wiggle(&s, 1340, 250 + (i%2)*60, .1, true, 0) == (i == 3));
    s = (Wiggle){0};
    for (int i = 0; i < 10; ++i)
        assert(!pointer_wiggle(&s, 250 + (i%2)*60, 250, .151, true, 0));
}

static void phases(FastKind kind, bool roll, bool parked) {
    FastState s = {.kind=kind};
    Pet p = {.width=2500, .height=900, .x=200, .y=500, .target_x=1800, .target_y=500,
             .follow_speed=570, .moving=true, .started=true};
    if (kind == FAST_LEAP) p.target_x = 445;
    bool special = false, guard = false;
    for (int i = 0; i < 180; ++i) {
        if (i == 45) {
            p.moving = false;
            p.follow_speed = 195;
        }
        PetFrame f = {.row=p.moving ? PET_RUN : PET_IDLE, .x=p.x-80, .y=p.y-64};
        int sheet = fast_pose(&s, &p, &f, 1.0/60, 1, !i, roll, parked);
        assert(f.col >= 0 && f.col < PET_COLS && f.row >= 0);
        assert(f.row < (sheet == SHEET_BASE ? PET_ROWS : 3));
        if (sheet == SHEET_SPECIAL) {
            special = true;
            if (kind == FAST_RIDE || kind == FAST_BOX) assert(!f.row);
        }
        if (kind == FAST_BOX && f.row == PET_RUN && f.col >= 13) guard = true;
        if (kind == FAST_LEAP && i == 50) assert(f.y < 420 && f.x > 120 && f.x < 365);
        if (kind == FAST_LEAP && i == 70) assert(f.x == 365 && f.y == 436 && f.row == 2);
        if (kind == FAST_LEAP && i == 120) assert(sheet == SHEET_CHIBI);
        if (kind == FAST_SWIM && i == 50) assert(s.active && f.row == PET_RUN);
        if (kind == FAST_SKATE && i == 75) assert(sheet == SHEET_SPECIAL && f.row == 2);
        double elapsed = s.elapsed;
        PetFrame held = {.x=p.x-80, .y=p.y-64};
        fast_pose(&s, &p, &held, 0, 1, false, false, false);
        assert(s.elapsed == elapsed);
    }
    assert(!s.active);
    assert(special == (kind == FAST_SKATE || kind == FAST_LEAP || (kind == FAST_RIDE && parked) ||
                       (kind == FAST_BOX && roll)));
    if (kind == FAST_BOX) assert(guard);
}

int main(void) {
    gesture();
    for (int i = FAST_NONE; i <= FAST_BOX; ++i) {
        phases((FastKind)i, false, false);
        phases((FastKind)i, true, true);
    }
    puts("Portable gesture and fast animation tests passed.");
    return 0;
}
