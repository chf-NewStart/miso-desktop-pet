#ifndef MISO_WHEEL_H
#define MISO_WHEEL_H

#include <math.h>
#include <stdbool.h>

enum { WHEEL_SIZE = 300, WHEEL_ROWS = 5 };
enum { WHEEL_WORK, WHEEL_SLEEP, WHEEL_SHOTS, WHEEL_MORE, WHEEL_PETS, WHEEL_EXTRA };

// Logical points from the top left, clockwise from 12 o'clock. Adding one
// gives the atlas column, with column zero reserved for no highlighted action.
static inline int wheel_hit(double x, double y) {
    double dx = x - WHEEL_SIZE / 2, up = WHEEL_SIZE / 2 - y;
    double radius = hypot(dx, up);
    if (!(radius >= 46 && radius <= 142)) return -1;
    double sectors = atan2(dx, up) * 6 / 6.283185307179586;
    return ((int)floor(sectors + .5) + 6) % 6;
}

static inline int wheel_tile(bool working, bool sleeping, bool can_break) {
    if (sleeping) return 1;
    if (working) return can_break ? 3 : 2;
    return can_break ? 4 : 0;
}

#endif
