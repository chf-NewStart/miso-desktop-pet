// cc -std=c99 -Wall -Wextra tests/motion.c -lm -o /tmp/miso-motion && /tmp/miso-motion
#include "../pet.h"
#include "../companions.h"
#include "../wheel.h"
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>

static PetFrame tick(Pet *pet, double x, double y, bool paused) {
    PetFrame f = pet_tick(pet, 1.0/60, x, y, 0, 0, 1280, 800, 1, false, paused, false);
    assert(f.row >= PET_IDLE && f.row < PET_SOCIAL_ROWS && f.col >= 0 && f.col < PET_COLS);
    assert(f.x >= 0 && f.x + PET_WIDTH <= 1280 && f.y >= 0 && f.y + PET_HEIGHT <= 800);
    assert(f.lift == 0);
    return f;
}

static void chase_and_rest(void) {
    Pet pet = {0};
    PetFrame f = tick(&pet, 100, 400, false);
    assert(f.left && f.row == PET_WALK);
    bool ran = false, swatted = false;
    for (int i = 0; i < 180; i++) {
        PetFrame prev = f;
        f = tick(&pet, 100, 400, false);
        assert(f.left && f.x <= prev.x && f.y <= prev.y);
        ran |= f.row == PET_RUN;
        swatted |= f.row == PET_SWAT;
    }
    assert(ran && swatted && f.row == PET_IDLE);
    assert(fabs(f.x - 100) < 12 && fabs(f.y + PET_HEIGHT/2 - 400) < 16);

    // A little cursor jitter shouldn't interrupt a nap.
    for (int i = 0; i < 800; i++) {
        f = tick(&pet, 100 + i%4, 400, false);
        assert(f.row == PET_IDLE || f.row == PET_NAP);
    }
    assert(f.row == PET_NAP);
    PetFrame awake = tick(&pet, 1180, 200, false);
    assert(!awake.left && awake.row == PET_WALK);
    for (int i = 0; i < 30; i++) awake = tick(&pet, 1180, 200, false);
    assert(awake.x > f.x && awake.y < f.y);

    for (int i = 0; i < 180; i++) {
        f = tick(&pet, 0, 0, true);
        assert(f.x == awake.x && f.y == awake.y && f.left == awake.left);
        assert(f.row == awake.row && f.col == awake.col);
    }
    assert(tick(&pet, 1180, 200, false).x > awake.x);
}

static void displays_and_sizes(double scale) {
    Pet pet = {0};
    const double w = PET_WIDTH * scale, h = PET_HEIGHT * scale;
    double highest = 0;
    // Move from the primary display to its upper left neighbour.
    for (int i = 0; i < 720; i++) {
        double x = i < 240 ? 0 : -1280, y = i < 240 ? 0 : -800;
        bool edge = i >= 480;
        PetFrame f = pet_tick(&pet, 1.0/60, x + (edge ? 1279 : 0), y,
                              x, y, 1280, 800, scale, edge, false, true);
        assert(f.x >= x && f.x+w <= x+1280 && f.y >= y && f.y+h <= y+800);
        assert(f.lift >= 0 && f.lift <= 5*scale);
        highest = fmax(highest, f.lift);
        if (edge) assert(f.y+h == y+800);
        if (i == 239 || i == 479) assert(f.left && f.y <= y+2 && f.x <= x+2);
        if (i == 719) assert(!f.left && f.x+w >= x+1278);
    }
    assert(highest > 4*scale);
}

static double half_second(int hz) {
    Pet pet = {0};
    PetFrame f = {0};
    for (int i = 0; i < hz/2; i++)
        f = pet_tick(&pet, 1.0/hz, 900, 0, 0, 0, 1280, 800, 1, false, false, false);
    assert(f.row == PET_RUN);
    return f.y;
}

static void reverse_and_resize(void) {
    Pet pet = {0};
    PetFrame f = {0};
    // After a reversal the pet should trail the pointer in the new direction.
    for (int i = -180; i <= 300; i++) {
        double px = i < 0 ? 100 : 100 + 3*i;
        f = pet_tick(&pet, 1.0/60, px, 400, 0, 0, 1280, 800, 1, true, false, false);
        if (i == 0) assert(f.left && f.x + PET_WIDTH/2 > px);
    }
    assert(!f.left && f.x + PET_WIDTH/2 < 1000 && f.x > 750);

    // Paused at the lower right, resize with the cursor on another monitor.
    for (int i = 0; i < 120; i++)
        f = pet_tick(&pet, 1.0/60, 1279, 400, 0, 0, 1280, 800, 1, true, false, false);
    assert(f.x + PET_WIDTH >= 1278 && f.y + PET_HEIGHT == 800);
    f = pet_tick(&pet, 0, -500, 400, -1280, 0, 1280, 800, 1.5, true, true, false);
    assert(f.x + PET_WIDTH*1.5 == 1280 && f.y + PET_HEIGHT*1.5 == 800);
}

static void manual_sleep(bool left) {
    Pet pet = {0};
    PetFrame f = {0};
    for (int i = 0; i < 180; i++) tick(&pet, left ? 250 : 950, 300, false);
    pet_sleep(&pet, true);
    // Moving the cursor to another display leaves the pet on its own pillow.
    for (int i = 0; i < 180; i++) {
        f = pet_tick(&pet, 1.0/60, -400, 300, -1280, 0, 1280, 800, 1, false, false, false);
        assert(f.x >= 0 && f.row != PET_SWAT);
        assert(f.bed == (f.row == PET_NAP));
    }
    assert(f.bed && f.left != left && f.y == 800 - PET_HEIGHT);
    assert(f.x == (left ? 0 : 1280 - PET_WIDTH));
    assert(pet_look(&pet, f, .1, 0, 0, 1, false, true).row == PET_NAP);
    int col = f.col;
    for (int i = 0; i < 20; i++) f = tick(&pet, 550, 100, false);
    assert(f.bed && f.col != col);
    pet_sleep(&pet, false);
    f = tick(&pet, 550, 100, false);
    assert(!f.bed && f.row == PET_WALK);
}

static PetFrame desk_tick(Pet *pet, double dt) {
    // The pointer is now on another monitor. Work stays on the original one.
    PetFrame f = pet_tick(pet, dt, -500, 80, -1280, 0, 1280, 800, 1, false, false, false);
    return pet_look(pet, f, dt, -500, 80, 1, false, true);
}

static void working_mode(bool left) {
    Pet pet = {0};
    PetFrame f = {0};
    for (int i = 0; i < 180; i++) tick(&pet, left ? 250 : 950, 300, false);
    pet_work(&pet, true);
    assert(pet.working && !pet.sleeping);
    for (int i = 0; i < 120 && !f.desk; i++) {
        f = desk_tick(&pet, 1.0/32);
        if (!f.desk) {
            assert(f.row == PET_WALK || f.row == PET_RUN);
            pet_break(&pet); // too early, still walking
        }
    }
    assert(f.desk && f.row == PET_WORK && f.y == 800-PET_HEIGHT);
    assert(f.x == (left ? 0 : 1280-PET_WIDTH));
    pet_sleep(&pet, true);
    f = desk_tick(&pet, 0);
    assert(f.bed && !f.desk && !pet.working && f.row == PET_NAP);
    pet_work(&pet, true);

    // With a 32 Hz clock each work frame lasts four ticks and a break frame
    // lasts eight. Check two full pairs of breaks, including both rollovers.
    for (int i = 0; i < 56*32; i++) {
        f = desk_tick(&pet, i ? 1.0/32 : 0);
        int elapsed = i % (14*32);
        int activity = (i / (14*32)) % 2 ? PET_SHOULDERS : PET_SNACK;
        assert(f.desk && !f.left && !f.bed && !pet.sleeping);
        assert(f.x == (left ? 0 : 1280-PET_WIDTH) && f.y == 800-PET_HEIGHT);
        assert(pet_work_col(&pet) == i/4 % PET_COLS);
        if (elapsed < 10*32) assert(f.row == PET_WORK && f.col == pet_work_col(&pet));
        else assert(f.row == activity && f.col == (elapsed-10*32)/8);
    }
    assert(desk_tick(&pet, 1.0/32).row == PET_WORK);
    for (int i = 0; i < 4; i++) {
        pet_break(&pet);
        f = desk_tick(&pet, 0);
        assert(f.row == (i%2 ? PET_SHOULDERS : PET_SNACK) && f.col == 0);
        for (int j = 1; j < 64; j++) {
            pet_break(&pet); // repeated clicks must not interrupt a break
            assert(desk_tick(&pet, 1.0/16).col == j/4);
        }
        assert(desk_tick(&pet, 1.0/16).row == PET_WORK);
    }
    pet_break(&pet);
    pet_work(&pet, false);
    f = tick(&pet, 550, 100, false);
    assert(!pet.working && !pet.sleeping && !f.desk && !f.bed && f.row == PET_WALK);
}

static void gaze(bool left, double scale) {
    Pet pet = {.x = -500, .y = 400, .started = true, .left = left};
    double x = pet.x, y = pet.y - 22 * scale;
    PetFrame idle = {.row = PET_IDLE, .col = 7, .left = left};
    // Host keeps the movement target fixed on hover, but passes the actual
    // pointer to pet_look, even on displays with negative coordinates.
    for (int i = 0; i < PET_COLS; i++) {
        double angle = i * 6.283185307179586 / PET_COLS;
        PetFrame base = pet_tick(&pet, .02, x, pet.y - 10*scale, -1280, 0, 1280, 800,
                                 scale, false, false, false);
        PetFrame f = pet_look(&pet, base, .02, x + 25*cos(angle), y + 25*sin(angle),
                              scale, false, true);
        assert(f.row == PET_LOOK && f.col == (left ? (8-i+16)%16 : i));
        assert(f.x == base.x && f.y == base.y && f.left == left);
    }
    double right = x + (left ? -50 : 50);
    assert(pet_look(&pet, idle, .01, right, y, scale, false, true).col == 0);
    // Hold direction across the zero-sector seam and over the eye itself.
    assert(pet_look(&pet, idle, .01, right, y-11, scale, false, true).col == 0);
    assert(pet_look(&pet, idle, .01, x, y, scale, false, true).col == 0);
    PetFrame frozen = pet_look(&pet, idle, 2, x, y+50, scale, true, true);
    assert(frozen.row == PET_LOOK && frozen.col == 0);
    assert(pet_look(&pet, idle, .02, x, y+50, scale, false, true).col == 4);
    assert(pet_look(&pet, idle, 1.4, x, y+50, scale, false, true).row == PET_LOOK);
    assert(pet_look(&pet, idle, .3, x, y+50, scale, false, true).row == PET_IDLE);
    for (int row = PET_WALK; row <= PET_NAP; row++) {
        PetFrame base = {.row = row, .col = 8};
        PetFrame f = pet_look(&pet, base, .02, x + row*8, y, scale, false, true);
        assert(f.row == row && f.col == 8);
    }
    PetFrame legacy = pet_look(&pet, idle, .01, x+50, y, scale, false, false);
    assert(legacy.row == idle.row && legacy.col == idle.col);
}

static void action_wheel(void) {
    assert(WHEEL_SIZE == 300);
    assert(wheel_hit(150, 150) == -1 && wheel_hit(0, 0) == -1);
    assert(wheel_hit(150, 104.01) == -1 && wheel_hit(150, 7.99) == -1);
    assert(wheel_hit(150, 104) == WHEEL_WORK && wheel_hit(150, 8) == WHEEL_WORK);
    assert(wheel_hit(150, 196) == -1 && wheel_hit(150, 292) == -1);
    const int actions[] = {WHEEL_WORK, WHEEL_SLEEP, WHEEL_SHOTS, WHEEL_MORE,
                           WHEEL_QUIT, WHEEL_PETS, WHEEL_EXTRA};
    assert(WHEEL_COLS == 8);
    for (int i = 0; i < WHEEL_SECTORS; i++)
        for (int offset = -24; offset <= 24; ++offset) {
            double angle = (i/7. + offset/360.) * 6.283185307179586;
            int hit = wheel_hit(150 + 100*sin(angle), 150 - 100*cos(angle));
            assert(hit == (i == WHEEL_QUIT && abs(offset) == 24 ? -1 : actions[i]));
        }
    assert(wheel_tile(false, false, false) == 0 && wheel_tile(false, false, true) == 4);
    assert(wheel_tile(false, true, true) == 1);
    assert(wheel_tile(true, false, false) == 2 && wheel_tile(true, false, true) == 3);
}

static PetGroup roster(Pet *pets, int total) {
    PetGroup result = {.count=total};
    for (int i = 0; i < total; ++i) result.pets[i] = pets + i;
    return result;
}

static void follow_call(double scale) {
    Pet pet = {.started=true, .x=200, .y=400, .follow_speed=195};
    for (int i=0; i<25; ++i) {
        PetFrame f = pet_tick(&pet, .02, 1800, 400, 0,0,2000,800,scale,false,false,false);
        assert(pet.speed <= 195*scale && f.row == PET_WALK);
    }
    assert(pet.speed == 195*scale);
    pet.follow_speed = 570;
    for (int i=0; i<10; ++i) {
        double before = pet.x;
        pet_tick(&pet, .02, 1800, 400, 0,0,2000,800,scale,false,false,false);
        assert(pet.x > before && pet.speed <= 570*scale);
    }
    assert(pet.speed == 570*scale);

    // On a long chase the boost may end before the destination. Slow
    // smoothly over several frames without coasting past walking speed.
    pet.follow_speed = 195;
    for (int i=0; i<15; ++i) {
        double before = pet.speed;
        pet_tick(&pet, .02, 1800, 400, 0,0,2000,800,scale,false,false,false);
        assert(pet.speed <= before && before - pet.speed <= 1700*.02*scale + 1e-8);
        assert(pet.speed >= 195*scale);
    }
    assert(pet.speed == 195*scale);

    // A nearby pet stays put. A more distant companion leaves immediately
    // despite both pointer hover and its normal staggered start delay.
    Pet pets[2] = {{.started=true, .x=925, .y=400}, {.started=true, .x=300, .y=400}};
    PetGroup g = roster(pets, 2);
    g.target[0] = (PetTarget){.set=true, .hold=true};
    g.target[1] = (PetTarget){.set=true, .x=1000, .y=400};
    pets[1].follow_speed = 570;
    for (int i=0; i<250; ++i) {
        double before = pets[1].x;
        for (int slot=0; slot<2; ++slot)
            pet_group_tick(&g, slot, i*.02, .02, i%2 ? 920 : 1080, 400, 0,0,2000,800,
                           scale,false,false,false,true);
        assert(pets[0].x == 925 && pets[0].y == 400 && !pets[0].moving);
        assert(i ? pets[1].x >= before : pets[1].x > before);
    }
    assert(fabs(pets[1].x - (1000 + 79*scale)) <= 1*scale && !pets[1].moving);
}

static PetFrame group(Pet *pets, int slot, int total, double time, bool edge, bool paused) {
    Pet *p = pets + slot;
    Pet before = *p;
    PetGroup actors = roster(pets, total);
    PetFrame f = pet_group_tick(&actors, slot, time, 1.0/60, -320, -400,
                                -1280, -800, 1280, 800, 1, edge, paused, false, false);
    assert(f.x >= -1280 && f.x <= -PET_WIDTH && f.y >= -800 && f.y <= -PET_HEIGHT);
    if (edge) assert(f.y == -PET_HEIGHT);
    if (before.started) {
        double distance = hypot(p->x - before.x, p->y - before.y);
        assert(distance < 10); // include adding or removing a neighbour
        if (paused) assert(distance == 0);
    }
    return f;
}

static void companions(bool edge) {
    Pet pets[PET_LIMIT] = {0};
    PetFrame frames[PET_LIMIT] = {0};
    // Begin with one pet, then add a companion on a paused secondary display.
    for (int i = 0; i < 180; i++) group(pets, 0, 1, 9, edge, false);
    assert(!pets[0].moving && pets[0].x > -420 && pets[0].x < -320);
    group(pets, 1, 2, 0, edge, true);
    assert(pets[1].width == 1280 && pets[1].wx == -1280 && pets[1].edge == edge);

    for (int total = 2; total <= PET_LIMIT; total++) {
        // Adding pets can shift their positions once. After they settle,
        // even a long pause must never start a walk or interrupt a nap.
        for (int i = 0; i < 45*60; ++i) {
            for (int j = 0; j < total; ++j) {
                PetFrame before = frames[j];
                frames[j] = group(pets, j, total, i/60., edge, false);
                assert(!frames[j].bed && !frames[j].desk);
                if (i > 5*60) {
                    assert(frames[j].x == before.x && frames[j].y == before.y);
                    assert(!pets[j].moving);
                    assert(frames[j].row == PET_IDLE || frames[j].row == PET_NAP);
                }
                if (i >= 18*60) assert(frames[j].row == PET_NAP);
            }
        }
    }

    // The leader keeps the right corner through work and sleep.
    for (int i = 0; i < 180; i++) group(pets, 0, 1, 16+i/60., edge, false);
    pet_work(pets, true);
    for (int i = 0; i < 32*60; i++) {
        if (i == 16*60) pet_sleep(pets, true);
        double t = i/60.0;
        for (int j = 0; j < 3; j++) frames[j] = group(pets, j, 3, t, edge, false);
        if (t >= 3) {
            assert(t < 16 ? frames[0].desk : frames[0].bed);
            assert(frames[1].x <= -2*PET_WIDTH && frames[2].x <= -2*PET_WIDTH);
        }
        if (t >= 14) assert(frames[1].row == PET_NAP && frames[2].row == PET_NAP);
    }
}

static void wide_display(void) {
    // Six small pets on a 4K display stay beside the pointer even through
    // tiny accidental movements.
    Pet pets[PET_LIMIT] = {0};
    PetGroup actors = roster(pets, PET_LIMIT);
    PetFrame initial[PET_LIMIT];
    for (int i = 0; i < 60*60; ++i) {
        for (int j = 0; j < PET_LIMIT; ++j) {
            PetFrame f = pet_group_tick(&actors, j, i/60., 1./60, 3839 - i%3, 0,
                                        0, 0, 3840, 2160, .75, false, false, false, false);
            if (!i) initial[j] = f;
            assert(!pets[j].moving && f.x == initial[j].x && f.y == initial[j].y);
            if (i > 12*60) assert(f.row == PET_NAP);
            for (int k = 0; k < j; ++k)
                assert(fabs(initial[k].x - f.x) >= 118 || fabs(initial[k].y - f.y) >= 96);
        }
    }
}

static void chase_together(bool edge) {
    Pet pets[2] = {0};
    PetGroup actors = roster(pets, 2);
    PetFrame f[2] = {0};
    double x = 300;
    // From a standstill the main pet turns immediately, the other responds
    // a fraction of a second later, and both stay in pursuit.
    for (int i = 0; i < 40*60; i++) {
        double t = i/60.;
        if (i == 570) x = 1160;
        if (i == 690) x = 120;
        if (i == 705) {
            double px = pets[0].x, py = pets[0].y;
            pet_group_tick(&actors, 0, t, .04, 50, 80, 0, 0, 1280, 800, 1, edge, true, false, false);
            assert(pets[0].x == px && pets[0].y == py);
        }
        for (int j = 0; j < 2; j++) {
            PetFrame before = f[j];
            f[j] = pet_group_tick(&actors, j, t, 1./60, x, 120, 0, 0, 1280, 800, 1,
                                  edge, false, false, false);
            if (i > 845) {
                assert(before.x == f[j].x && before.y == f[j].y && !pets[j].moving);
                if (i >= 27*60) assert(f[j].row == PET_NAP);
            }
            assert(!edge || f[j].y == 800 - PET_HEIGHT);
        }
        if (i == 569) assert(f[0].row == PET_IDLE && f[1].row == PET_IDLE);
        if (i == 572) assert(pets[0].moving && !pets[1].moving);
        if (i == 582) assert(pets[0].moving && pets[1].moving);
        if (i == 600) assert(pets[0].speed > pets[1].speed && pets[1].speed > 480);
        if (i == 689) assert(pets[0].x > 1000 && pets[1].x > 1190);
        if (i == 809) assert(pets[0].x < 90 && pets[1].x < 355);
        if (i == 812) assert(pets[1].group_pointer.active && pets[1].moving);
        if (i == 845) assert(!pets[0].group_pointer.active && !pets[1].group_pointer.active);
    }
}

static void crossing_pointer(double target) {
    // Start both pets to the left. The right-hand pet must pass through
    // the pointer on both short and long trips to reach its place.
    Pet pets[2] = {{.started=true,.x=211,.y=326}, {.started=true,.x=369,.y=326}};
    PetGroup actors = roster(pets, 2);
    bool crossed = false, arrived = false;
    for (int i = 0; i < 60*12; ++i) {
        double x = i == 0 ? 280 : i < 108 ? 290 : target;
        for (int j = 0; j < 2; ++j) {
            bool hover = fabs(pets[j].x - x) < 42 && fabs(pets[j].y - 300) < 40;
            if (i > 108 && j == 1 && hover) crossed = true;
            pet_group_tick(&actors, j, i/60., 1./60, x, 300, 0, 0, 3840, 800,
                           1, false, false, false, hover);
        }
        if (i > 108 && !pets[0].group_pointer.active) break;
        if (i > 108 && !pets[0].moving && !pets[1].moving &&
            fabs(pets[0].x - (target - 79)) <= 1 && fabs(pets[1].x - (target + 79)) <= 1)
            arrived = true;
    }
    assert(crossed && arrived && !pets[0].group_pointer.active);
}

// Aim at the pet's original position before the pointer ever touches the
// clickable pixels. Also try turning back while the pets are still running.
static void aim_for_pet(int target, double scale, bool edge, bool running, bool ignore) {
    Pet pets[2] = {0};
    PetGroup actors = roster(pets, 2);
    actors.skip_aim[0] = actors.skip_aim[1] = ignore;
    double x = 1150, y = 400, tx = 0, ty = 0;
    int direction = target == 0 ? 1 : -1;
    for (int i = -240; i < 240; ++i) {
        if (running && i >= -60 && i < 0) x += direction * 7 * scale;
        if (!i) {
            assert(pets[target].moving == running);
            tx = pets[target].x;
            ty = pets[target].y;
        }
        double progress = pet_clamp((i+1)/60., 0, 1);
        double px = x + (tx-x)*progress, py = y + (ty-y)*progress;
        if (i >= 150) px += direction * 500 * scale;
        for (int j = 0; j < 2; ++j)
            pet_group_tick(&actors, j, (i+240)/60., 1./60, px, py,
                           0, 0, 2300, 800, scale, edge, false, false, false);
        if (i >= 0 && i < 150 && !ignore) {
            // A runner can finish one stride tick while the first few
            // points of a reversal clear the trackpad jitter threshold.
            assert(fabs(pets[target].x-tx) < (running ? 10 : 1)*scale);
            assert(fabs(pets[target].y-ty) < (running ? 10 : 1)*scale);
            if (i > 1) assert(!pets[target].moving);
        }
        if (i == 149 && ignore) assert(fabs(pets[target].x-tx) > 60*scale);
    }
    assert(direction * (pets[target].x-tx) > 300*scale);
}

static void shared_breaks(void) {
    Pet p[2] = {0};
    PetGroup actors = roster(p,2);
    actors.partners[0] = p+1;
    actors.partners[1] = p;
    PetFrame f[2];
    int snacks = 0, shoulders = 0;
    double time = 0;
    // A matching pair catches up and takes two breaks in place, then naps.
    for (int i=0; i<22*32; ++i, time+=1./32) {
        for (int j=0; j<2; ++j) {
            f[j] = pet_group_tick(&actors,j,time,1./32,640,300,0,0,1280,800,1,false,false,false,false);
            assert(f[j].x == 640-80+(j ? 79 : -79) && f[j].y == 326-64);
            assert(!pet_parked(p+j) && !p[j].moving);
        }
        if (f[0].row >= PET_SNACK) {
            assert(p[1].scene<0 && p[0].scene==f[0].row);
            assert(f[0].col>=0 && f[0].col<PET_COLS);
            snacks += f[0].row==PET_SNACK;
            shoulders += f[0].row==PET_SHOULDERS;
        } else assert(!p[1].scene);
    }
    assert(snacks == 4*32 && shoulders == 4*32);
    assert(f[0].row == PET_NAP && f[1].row == PET_NAP);
    // The other wheel can start the next scene. Sleep cancels it.
    pet_request_break(p+1,p);
    assert(p[1].scene == PET_SNACK && p[0].scene < 0);
    assert(!pet_can_break(p,p+1));
    pet_sleep(p,true);
    pet_group_scenes(&actors,.02,1,false);
    assert(!p[1].scene && !p[0].scene && !pet_can_break(p+1,p));

    pet_work(p,true);
    pet_work(p+1,true);
    snacks = shoulders = 0;
    for (int i=0; i<30*32; ++i, time+=1./32) {
        for (int j=0; j<2; ++j) {
            f[j] = pet_group_tick(&actors,j,time,1./32,i,100,0,0,1280,800,1,false,false,false,false);
            assert(p[j].working);
            if (i>2*32) assert(f[j].desk && f[j].x == (j ? 1120 : 0));
        }
        if (p[0].scene > 0) {
            assert(p[1].scene<0);
            snacks += f[0].row==PET_SNACK;
            shoulders += f[0].row==PET_SHOULDERS;
        }
    }
    assert(snacks==4*32 && shoulders==4*32);
    pet_request_break(p,p+1);
    assert(p[0].scene>0 && p[1].scene<0);
    pet_work(p,false);
    pet_group_scenes(&actors,.02,1,false);
    assert(!p[0].scene && !p[1].scene && !p[0].working && p[1].working);

    // Distant and sleeping pets stay put, and a new mouse movement can
    // interrupt an automatic greeting without resetting anyone's mode.
    pet_work(p+1,false);
    for (int i=0; i<500; ++i) pet_group_scenes(&actors,.04,1,false);
    assert(!p[0].scene && !p[1].scene);
    p[0].x = p[1].x - 158;
    for (int i=0; i<130; ++i) pet_group_scenes(&actors,.04,1,false);
    assert(p[0].scene>0 && p[1].scene<0);
    pet_group_scenes(&actors,.04,1,true);
    assert(!p[0].scene && !p[1].scene);
}

static void separate_modes(void) {
    Pet pets[PET_LIMIT] = {0};
    PetGroup actors = roster(pets, PET_LIMIT);
    PetFrame f[PET_LIMIT];
    // More desks than fit on one row at 150% zoom. All start on the same side.
    for (int j = 0; j < PET_LIMIT; ++j) {
        pet_tick(pets+j, .01, 900, 200, 0, 0, 960, 650, 1.5, true, false, false);
        pet_work(pets+j, true);
    }
    for (int i = 0; i < 240; ++i) {
        for (int j = 0; j < PET_LIMIT; ++j)
            f[j] = pet_group_tick(&actors, j, i/60., 1./60, 120, 70, 0, 0, 960, 650,
                                  1.5, true, false, false, false);
    }
    for (int j = 0; j < PET_LIMIT; ++j) {
        assert(f[j].desk && !f[j].bed);
        for (int k = 0; k < j; ++k)
            assert(fabs(f[j].x-f[k].x) >= 240 || fabs(f[j].y-f[k].y) >= 192);
    }

    // Promote a working companion, stop only its desk, put a third to bed.
    actors.pets[0] = pets+1;
    actors.pets[1] = pets;
    pet_work(pets+1, false);
    pet_sleep(pets+2, true);
    double x = pets[0].x, y = pets[0].y;
    for (int i = 240; i < 420; ++i) {
        for (int j = 0; j < PET_LIMIT; ++j)
            f[j] = pet_group_tick(&actors, j, i/60., 1./60, i, 70, 0, 0, 960, 650,
                                  1.5, true, false, false, false);
        assert(!f[0].desk && !f[0].bed && f[1].desk && f[2].bed);
        assert(pets[0].x == x && pets[0].y == y && pets[0].rest > 0);
    }
}

static void gestures(void) {
    Pet pets[2] = {0};
    PetGroup actors = roster(pets,2);
    for (int j = 0; j < 2; ++j)
        pet_group_tick(&actors,j,0,.01,500,400,0,0,1280,720,1,false,false,false,false);
    Pet *p = pets+1;
    assert(pet_effect(p) == -1);
    for (int i = 0; i < 4; ++i) {
        pet_press_begin(p, i*.5, 500, 400);
        assert(pet_press_update(p,i*.5+.35,503,404,false) == PET_WAIT);
        assert(pet_press_update(p,i*.5+.399,503,404,true) == PET_TAP);
        assert(pet_effect(p) == (i>2?2:i)*PET_EFFECT_COLS && pet_effect(pets) == -1);
        assert(pet_reaction_frame(p,(PetFrame){0},6).row == PET_SWAT);
    }
    for (int i = 0; i < 35; i++)
        pet_group_tick(&actors,1,2,.04,500,400,0,0,1280,720,1,false,true,false,true);
    assert(pet_effect(p)==-1);
    pet_press_begin(p,3,500,400);
    assert(pet_press_update(p,3.4,500,400,false)==PET_HOLD);
    assert(pet_press_update(p,4,500,400,true)==PET_NONE && pet_effect(p)==-1);
    pet_press_begin(p,4,500,400);
    assert(pet_press_update(p,4.5,500,400,true)==PET_HOLD);
    pet_press_begin(p,5,500,400);
    pet_press_cancel(p);
    assert(pet_press_update(p,5.1,500,400,true)==PET_NONE);

    double originalX=pets->x, originalY=pets->y;
    pet_press_begin(p,6,p->x-10,p->y-12);
    assert(pet_press_update(p,6.15,600,230,false)==PET_DRAG);
    assert(pet_press_update(p,7,600,230,false)==PET_DRAG);
    pet_drag_to(p,600,230,0,0,1280,720,1);
    for(int j=0;j<2;j++)
        pet_group_tick(&actors,j,7,.04,600,230,0,0,1280,720,1,false,false,false,false);
    assert(p->x==610 && p->y==242 && pets->x==originalX && pets->y==originalY);
    assert(pet_press_update(p,7.1,910,600,true)==PET_DROP);
    pet_drag_to(p,910,600,0,0,1280,720,1);
    for(int i=0;i<100;i++) for(int j=0;j<2;j++)
        pet_group_tick(&actors,j,7.1+i*.04,.04,910,600,0,0,1280,720,1,false,false,false,false);
    assert(p->x==920 && p->y==612 && pets->x==originalX && pets->y==originalY);
    assert(pet_effect(p)==-1);
    for (int i=0;i<2;i++) {
        pet_corner_mode(p,i?PET_WORK:PET_NAP);
        pet_press_begin(p,12,p->x,p->y);
        assert(pet_press_update(p,12.1,-2,-1,true)==PET_DROP);
        pet_drag_to(p,-2,-1,-1280,-720,1280,720,1.5);
        assert(p->x==-120 && p->y==-96);
        pet_press_begin(p,13,p->x,p->y);
        assert(pet_press_update(p,13.09,p->x,p->y,true)==PET_TAP);
        assert(p->touch.taps==1 && pet_effect(p)==(i?3:6)*PET_EFFECT_COLS);
        PetFrame f=pet_group_tick(&actors,1,13.1,.04,-110,-120,-1280,-720,1280,720,1.5,false,false,false,true);
        assert(!p->moving && p->x==-120 && p->y==-96);
        assert(pet_reaction_frame(p,f,PET_GREETING_ROWS).row==(i?PET_DESK_HELLO:PET_NAP));
        assert(pet_reaction_frame(p,f,PET_TRACKING_ROWS).row==(i?PET_SWAT:PET_NAP));
        assert(pet_reaction_frame(p,f,PET_SOCIAL_ROWS).row==(i?PET_WORK:PET_NAP));
    }
}

int main(void) {
    gestures();
    for (int target = 0; target < 2; ++target) {
        const double scale[] = {.75, 1, 1.5};
        for (int i = 0; i < 3; ++i) {
            aim_for_pet(target, scale[i], false, false, false);
            aim_for_pet(target, scale[i], true, false, false);
            aim_for_pet(target, scale[i], false, true, false);
            aim_for_pet(target, scale[i], false, false, true);
        }
    }
    chase_together(false);
    chase_together(true);
    crossing_pointer(850);
    crossing_pointer(3500);
    separate_modes();
    shared_breaks();
    wide_display();
    companions(false);
    companions(true);
    action_wheel();
    assert(PET_ROWS == 5 && PET_LOOK == 5 && PET_TRACKING_ROWS == 6);
    assert(PET_WORK == 6 && PET_WORK_ROWS == 7 && PET_SNACK == 7 &&
           PET_SHOULDERS == 8 && PET_SOCIAL_ROWS == 9);
    working_mode(true);
    working_mode(false);
    manual_sleep(true);
    manual_sleep(false);
    gaze(true, 1.5);
    gaze(false, .75);
    chase_and_rest();
    follow_call(.75);
    follow_call(1);
    follow_call(1.5);
    reverse_and_resize();
    displays_and_sizes(0.75);
    displays_and_sizes(1);
    displays_and_sizes(1.5);
    assert(fabs(half_second(30) - half_second(120)) < 12);
    puts("Motion tests passed.");
    return 0;
}
