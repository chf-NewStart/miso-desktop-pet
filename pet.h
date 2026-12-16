#ifndef MISO_PET_H
#define MISO_PET_H

#include <stdbool.h>
#include <math.h>

enum { PET_WIDTH = 160, PET_HEIGHT = 128, PET_COLS = 16 };
enum { PET_IDLE, PET_WALK, PET_RUN, PET_SWAT, PET_NAP, PET_ROWS };
enum { PET_LOOK = PET_ROWS, PET_TRACKING_ROWS };

typedef struct {
    double x, y;                 // top-left of the transparent window
    int row, col;
    bool left, bed;
    double lift;                 // upward offset for a single picture
} PetFrame;

typedef struct {
    double x, y;                 // centre in desktop points, positive Y down
    double wx, wy, width, height;
    double speed, stride, rest, travel;
    double pointer_x, pointer_y, look_time;
    int look_col;
    bool pointer_seen;
    bool started, left, moving, swat, edge, sleeping, corner_left;
} Pet;

// Pick one lower corner on this display and keep it while the pointer moves.
static inline void pet_sleep(Pet *p, bool sleeping) {
    p->sleeping = sleeping;
    p->corner_left = p->x < p->wx + p->width / 2;
    p->rest = p->speed = p->travel = 0;
    p->moving = p->swat = false;
    p->look_time = 0;
    p->pointer_seen = false;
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
    if (!enabled || p->sleeping || frame.row == PET_NAP) {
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

// Both hosts supply the work area of the display containing the pointer.
// A zero-initialized Pet is ready to use. dt is elapsed monotonic time in seconds.
static inline PetFrame pet_tick(Pet *p, double dt, double px, double py,
                                 double wx, double wy, double width, double height,
                                 double scale, bool edge, bool paused, bool single_picture) {
    // When paused, resizing should keep the pet on its current display.
    if ((!paused && !p->sleeping) || !p->started) {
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
    p->y = p->edge ? ymax : pet_clamp(p->y, ymin, ymax);

    if (!paused) {
        // Keep the nose beside the pointer. Hysteresis prevents repeated flips
        // when the pointer passes over the middle of the cat.
        if (!p->sleeping && fabs(px - p->x) > 20 * scale) p->left = px < p->x;
        // Let the pointer pass the pet on a reversal before giving chase.
        double tx = pet_clamp(pet_clamp(p->x, px-gap, px+gap), xmin, xmax);
        double ty = edge ? ymax : pet_clamp(py + 10 * scale, ymin, ymax);
        if (p->sleeping) {
            tx = p->corner_left ? xmin : xmax;
            ty = ymax;
            p->left = p->corner_left;
        }
        double dx = tx - p->x, dy = ty - p->y, d = hypot(dx, dy);

        if (d > (p->moving || p->sleeping ? 1 : 13) * scale) {
            // Brake to a stop using the distance left. Animate by distance
            // travelled so paw speed is independent of the host's timer.
            double goal = fmin(570 * scale, sqrt(2 * 1700 * scale * d));
            p->speed = fmin(goal, p->speed + 1850 * scale * dt);
            double step = fmin(d, p->speed * dt);
            p->x += dx * step / d;
            p->y += dy * step / d;
            p->travel += step / scale;
            double stride_length = scale * (p->speed > 265 * scale ? 146 : 76);
            p->stride = pet_phase(p->stride + step / stride_length);
            p->moving = true;
            p->rest = 0;
        } else {
            if (p->moving) p->swat = !p->sleeping && p->travel > 90;
            if (p->sleeping) {
                p->x = tx; p->y = ty;
                p->left = !p->corner_left; // face the room on the pillow
            }
            p->travel = p->speed = 0;
            p->moving = false;
            p->rest += dt;
        }
    }

    int row = PET_IDLE;
    double phase = p->rest / 3.2, lift = 0;
    if (p->moving) {
        row = p->speed > 265 * scale ? PET_RUN : PET_WALK;
        phase = p->stride;
        if (single_picture) lift = 5 * scale * fabs(sin(phase * 6.283185307179586));
    } else if (p->swat && p->rest < 0.8) {
        row = PET_SWAT;
        phase = p->rest / 0.8;
    } else if (p->sleeping || p->rest >= 12) {
        row = PET_NAP;
        phase = (p->sleeping ? p->rest : p->rest - 12) / 3.2;
    }

    return (PetFrame){.x = round(p->x - hw), .y = round(p->y - hh),
                      .row = row, .col = (int)(pet_phase(phase) * PET_COLS),
                      .left = p->left, .bed = p->sleeping && row == PET_NAP, .lift = lift};
}
#endif
