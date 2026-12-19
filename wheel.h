#ifndef MISO_WHEEL_H
#define MISO_WHEEL_H

#include <math.h>
#include <stdbool.h>

enum { WHEEL_SIZE = 300, WHEEL_ROWS = 5 };
enum { WHEEL_WORK, WHEEL_SLEEP, WHEEL_SHOTS, WHEEL_MORE, WHEEL_QUIT, WHEEL_PETS, WHEEL_EXTRA,
       WHEEL_SECTORS, WHEEL_COLS = WHEEL_SECTORS + 1 };

// Logical points from the top left, clockwise from 12 o'clock. Adding one
// gives the atlas column, with column zero reserved for no highlighted action.
static inline int wheel_hit(double x, double y) {
    double dx = x - WHEEL_SIZE / 2, up = WHEEL_SIZE / 2 - y;
    double radius = hypot(dx, up);
    if (!(radius >= 46 && radius <= 142)) return -1;
    double sectors = atan2(dx, up) * WHEEL_SECTORS / 6.283185307179586;
    int index = (int)floor(sectors + .5);
    int hit = (index + WHEEL_SECTORS) % WHEEL_SECTORS;
    // Leave a small inactive rim around Quit to protect neighbouring clicks.
    if (hit == WHEEL_QUIT && (fabs(sectors-index) > .455 || radius < 53 || radius > 138))
        return -1;
    return hit;
}

static inline int wheel_tile(bool working, bool sleeping, bool can_break) {
    if (sleeping) return 1;
    if (working) return can_break ? 3 : 2;
    return can_break ? 4 : 0;
}

#endif
