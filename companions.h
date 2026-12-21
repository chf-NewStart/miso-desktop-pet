#ifndef MISO_COMPANIONS_H
#define MISO_COMPANIONS_H

#include "pet.h"
#include "gesture.h"

enum { PET_LIMIT = 6 };
typedef struct {
    bool set, hold;
    double x, y;
    bool anchor; // keep this pet's place in a group call
    bool finish; // complete a trick at its previous destination
} PetTarget;

typedef struct {
    int count;
    Pet *pets[PET_LIMIT];
    bool skip_aim[PET_LIMIT];  // hidden or click-through windows
    Pet *partners[PET_LIMIT];  // matching two-person artwork, if present
    double corner_spacing;     // positive for Corner Peek, zero for Follow Pointer
    PetTarget target[PET_LIMIT];  // explicit call to a point, or a local bounce
    bool pause_follow[PET_LIMIT]; // hold just this follower while the group clock continues
} PetGroup;

static inline double pet_peek_delay(int slot) {
    return 6.0 + .26 * slot;
}

static inline bool pet_parked(const Pet *p) {
    return p->working || p->sleeping;
}

static inline bool pet_can_break(const Pet *p, const Pet *partner) {
    if (p->sleeping || p->scene || (p->working && p->moving)) return false;
    if (!partner) {
        double elapsed = p->rest >= PET_WORK_CYCLE ? p->rest - PET_WORK_CYCLE : p->rest;
        return p->working && elapsed < PET_WORK_SECONDS;
    }
    return !partner->sleeping && !partner->scene && !(partner->working && partner->moving);
}

static inline void pet_start_scene(Pet *host, Pet *guest, bool manual) {
    host->scene = host->shoulders_next ? PET_SHOULDERS : PET_SNACK;
    guest->scene = -1;
    host->shoulders_next = guest->shoulders_next = !host->shoulders_next;
    host->manual_scene = manual;
    host->scene_time = host->together = guest->together = 0;
    host->moving = guest->moving = host->swat = guest->swat = false;
    host->speed = guest->speed = host->travel = guest->travel = 0;
}

static inline void pet_request_break(Pet *p, Pet *partner) {
    if (!pet_can_break(p, partner)) return;
    if (partner) pet_start_scene(p, partner, true);
    else pet_break(p);
}

// Each pair shares one animation clock, independent of both pets' desk,
// nap and chase state. Neither pet moves to play the two-person scene.
static inline void pet_pair_tick(Pet *a, Pet *b, double dt, double scale, bool moved) {
    Pet *host = a->scene > 0 ? a : b;
    Pet *guest = host == a ? b : a;
    if (a->scene || b->scene) {
        host->scene_time += dt;
        bool interrupt = moved && !host->manual_scene && !a->working && !b->working;
        if (host->scene > 0 && guest->scene < 0 && !interrupt &&
            host->scene_time < PET_BREAK_SECONDS) return;
        a->scene = b->scene = 0;
        a->together = b->together = 0;
        return;
    }
    bool desk = a->working || b->working;
    bool nearby = a->wx == b->wx && a->wy == b->wy &&
                  fabs(a->x-b->x) <= PET_WIDTH*1.25*scale &&
                  fabs(a->y-b->y) <= PET_HEIGHT*1.1*scale;
    if (a->touch.remaining > 0 || b->touch.remaining > 0) return;
    if (!a->started || !b->started || !pet_can_break(a,b) ||
        (!desk && (moved || a->moving || b->moving || !nearby ||
                   a->rest >= 12 || b->rest >= 12))) {
        a->together = b->together = 0;
        return;
    }
    a->together = b->together = fmin(a->together,b->together) + dt;
    if (a->together >= (desk ? PET_WORK_SECONDS : 5)) {
        Pet *owner = b->working && !a->working ? b : a;
        pet_start_scene(owner, owner == a ? b : a, false);
    }
}

static inline void pet_group_scenes(const PetGroup *group, double dt, double scale, bool moved) {
    for (int i = 0; i < group->count; ++i) {
        Pet *p = group->pets[i], *partner = group->partners[i];
        if (!partner) {
            p->scene = 0;
            p->together = 0;
            continue;
        }
        for (int j = i+1; j < group->count; ++j) {
            if (group->pets[j] != partner) continue;
            // While tucked in, only a deliberate break or two working pets
            // should start a shared scene. Always let a scene finish.
            if (group->corner_spacing && !p->scene && !partner->scene &&
                !(p->working && partner->working)) {
                p->together = partner->together = 0;
            } else {
                pet_pair_tick(p, partner, pet_clamp(dt, 0, .08), scale, moved);
            }
        }
    }
}

// The pointer normally rests in the gap between two pets. As it heads
// toward either one, keep the formation still so its neighbour can't
// slide over the intended target. Only the artwork itself accepts clicks.
static inline bool pet_aiming(const PetGroup *group, const PetPointer *previous,
                              double px, double py, double scale) {
    bool near = false, toward = false;
    double mx = px - previous->x, my = py - previous->y;
    bool turned = previous->active && mx*previous->dx + my*previous->dy < 0;
    for (int i = 0; i < group->count; ++i) {
        const Pet *p = group->pets[i];
        if (group->skip_aim[i] || !p->started || pet_parked(p)) continue;
        double dx = px - p->x, dy = py - p->y;
        if (fabs(dx) <= (PET_WIDTH/2 + 4)*scale &&
            fabs(dy) <= (PET_HEIGHT/2 + 4)*scale) near = true;
        double distance = hypot(dx, dy);
        if (distance >= hypot(previous->x - p->x, previous->y - p->y)) continue;
        // Give a running pet room to stop when the pointer turns back
        // toward it. Simply running under the pointer shouldn't stop it.
        if ((previous->aiming || (p->moving && turned)) &&
            distance < 1.5*PET_WIDTH*scale) return true;
        // In bottom-edge mode the pointer can start far above the pet.
        // Check where the downward path intersects the row.
        if (p->edge && dy < 0 && my > 0 &&
            fabs(dx - dy*mx/my) <= PET_WIDTH/2*scale) return true;
        if (!p->moving) toward = true;
    }
    return near && (previous->aiming || toward);
}

// Every window sees the same activity, even if the main pet is asleep or its
// artwork doesn't support gaze. Host clocks stop during pauses and menus.
static inline void pet_group_input(const PetGroup *group, double clock,
                                   double px, double py, double scale) {
    PetPointer *input = &group->pets[0]->group_pointer;
    if (!input->sampled || clock < input->last_move) {
        *input = (PetPointer){.sampled=true, .x=px, .y=py};
    }
    // Adding a pet can require making room. Reordering the same group
    // (including choosing a different main pet) needs no such adjustment.
    bool added = group->count > input->count;
    input->count = group->count;
    if (added || hypot(px - input->x, py - input->y) >= 4*scale) {
        input->aiming = !added && pet_aiming(group, input, px, py, scale);
        if (!input->active) input->since = clock;
        input->active = true;
        input->last_move = clock;
        input->dx = px - input->x;
        input->dy = py - input->y;
        input->x = px;
        input->y = py;
    } else if (input->active && clock - input->last_move >= 2.0) {
        // Let slower pets finish a long chase before fixing their positions.
        for (int j = 0; j < group->count; ++j) {
            Pet *pet = group->pets[j];
            if (!pet_parked(pet) && pet->moving) return;
        }
        input->active = false;
    }
}

// Each parked character owns its place until it leaves, including when a
// different pet becomes main. Two desks can therefore work independently.
static inline void pet_assign_berth(const PetGroup *group, Pet *p) {
    if (p->berth) return;
    bool taken[PET_LIMIT+1] = {false};
    for (int j = 0; j < group->count; ++j) {
        const Pet *other = group->pets[j];
        if (pet_parked(other) && other->wx == p->wx && other->wy == p->wy)
            taken[other->berth] = true;
    }
    for (int i = 0; i < PET_LIMIT; ++i) {
        int choice = 1 + (i ^ (int)!p->corner_left);
        if (!taken[choice]) {
            p->berth = choice;
            p->corner_left = choice % 2 != 0;
            return;
        }
    }
}

// Corner Peek keeps the display chosen on launch or by a deliberate drag.
// Only the art slides below the edge. The actual window stays on the screen.
static inline PetFrame pet_corner_tick(const PetGroup *group, int slot, double dt,
                                      double wx, double wy, double width, double height,
                                      double scale, bool paused, bool single_picture) {
    Pet *p = group->pets[slot];
    if (p->started) {
        wx = p->wx; wy = p->wy; width = p->width; height = p->height;
    }
    int index = 0, count = 0, right = 0, left = 0;
    for (int j = 0; j < group->count; ++j) {
        Pet *other = group->pets[j];
        if (other->started && (other->wx != wx || other->wy != wy)) continue;
        if (pet_parked(other)) {
            if (other->berth % 2) left = (int)fmax(left, (other->berth+1)/2);
            else right = (int)fmax(right, other->berth/2);
        } else {
            if (j < slot) ++index;
            ++count;
        }
    }
    double w = PET_WIDTH*scale, h = PET_HEIGHT*scale;
    double space = fmax(0, width - (1 + left + right)*w);
    double step = count > 1 ? fmin(group->corner_spacing*scale, space/(count-1)) : 0;
    double x = wx + width - w/2 - right*w - index*step;
    double y = wy + height - h/2;
    if (!p->started) {
        p->started = true;
        p->x = x; p->y = y;
    }
    // Let the pet stay where it was dropped for one visit before walking home.
    if (p->touch.placed && p->rest >= pet_peek_delay(slot)) p->touch.placed = false;
    if (p->touch.placed) { x = p->x; y = p->y; }
    PetFrame f = pet_move(p, dt, x, y, wx, wy, width, height, scale, false, paused,
                          single_picture, true, .76);
    if (!p->moving) {
        // Land exactly on the sill even if braking ended a fraction short.
        if (!paused && !p->touch.placed) {
            p->x = fmax(wx+w/2, x); p->y = fmax(wy+h/2, y);
            f.x = round(p->x-w/2); f.y = round(p->y-h/2);
        }
        // Keep the idle blink looping instead of switching to the nap pose.
        if (p->rest >= 11) p->rest -= 3.2;
        p->swat = false;
        p->left = f.left = true;
        f.row = PET_IDLE;
        f.col = (int)(pet_phase(p->rest/3.2 + slot*.37)*PET_COLS);
    }
    return f;
}

// Tick in roster order. The main pet samples the raw cursor before applying
// hover or a personal mode. Copy the sample so promotion retains the clock.
static inline PetFrame pet_group_tick(const PetGroup *group, int slot,
                                      double clock, double dt, double px, double py,
                                      double wx, double wy, double width, double height,
                                      double scale, bool edge, bool paused,
                                      bool single_picture, bool hover) {
    Pet *p = group->pets[slot];
    p->touch.remaining = fmax(0, p->touch.remaining - pet_clamp(dt, 0, .08));
    if (slot == 0) {
        // Consume a drag's final sample too, so dropping a companion
        // never launches a new chase.
        bool held = false, dropped = false;
        for (int i = 0; i < group->count; ++i) {
            PetTouch *touch = &group->pets[i]->touch;
            if (group->corner_spacing && pet_parked(group->pets[i]))
                pet_assign_berth(group, group->pets[i]);
            if (group->corner_spacing && touch->dropped) touch->placed = true;
            held |= touch->state != PET_NONE;
            dropped |= touch->dropped;
            touch->dropped = false;
        }
        if (held || dropped) {
            p->group_pointer = (PetPointer){.sampled=true, .x=px, .y=py, .count=group->count,
                                            .held=held, .aiming=true};
        } else if (!paused) {
            p->group_pointer.held = false;
            bool moved = p->group_pointer.sampled &&
                hypot(px - p->group_pointer.x, py - p->group_pointer.y) >= 4*scale;
            if (!group->corner_spacing) pet_group_input(group, clock, px, py, scale);
            pet_group_scenes(group, dt, scale, moved && !group->corner_spacing);
        } else p->group_pointer.held = false;
    }
    if (slot != 0) p->group_pointer = group->pets[0]->group_pointer;
    if (p->group_pointer.held && p->started) paused = true;

    if (p->scene && group->partners[slot]) {
        return (PetFrame){.x=round(p->x - PET_WIDTH*scale/2), .y=round(p->y - PET_HEIGHT*scale/2),
                          .desk=p->working, .row=p->scene > 0 ? p->scene : PET_IDLE,
                          .col=p->scene > 0 ? (int)(p->scene_time*PET_COLS/PET_BREAK_SECONDS) : 0};
    }

    if (group->corner_spacing && !pet_parked(p))
        return pet_corner_tick(group, slot, dt, wx, wy, width, height, scale, paused, single_picture);

    if (group->pause_follow[slot] && p->started && !pet_parked(p)) paused = true;
    PetPointer input = p->group_pointer;
    // A deliberate call supersedes the click-aiming heuristic and stagger.
    // Keep the shared pointer sample intact for pets that follow normally.
    PetTarget target = group->target[slot];
    if (target.finish && p->started && !pet_parked(p))
        return pet_move(p, dt, p->target_x, p->target_y, p->wx, p->wy, p->width, p->height,
                        scale, p->edge, paused, single_picture, true, 1);
    if (target.set && !pet_parked(p)) {
        if (target.hold)
            return pet_move(p, dt, p->x, p->y, wx, wy, width, height,
                            scale, edge, paused, single_picture, true, 1);
        input.x = px = target.x;
        input.y = py = target.y;
        input.sampled = input.active = true;
    }
    // A pointer steered onto a pet should hold it for a click. A moving pet
    // crossing under an already stationary pointer should keep going.
    bool aimed = !p->moving || clock - input.last_move < .15;
    bool hold = !target.set && p->started && !paused && !pet_parked(p) && !group->skip_aim[slot] &&
                (input.aiming || p->touch.remaining > 0 || (hover && (group->count == 1 || aimed)));
    if (pet_parked(p)) pet_assign_berth(group, p);
    if (group->count == 1 || pet_parked(p)) {
        PetFrame f = pet_tick(p, dt, hold ? p->x : px, hold ? p->y - 10*scale : py,
                              wx, wy, width, height, scale, edge, paused, single_picture);
        // Only the pair clock may start a joint scene when both pets are out.
        if (group->partners[slot] && f.desk && f.row >= PET_SNACK) {
            f.row = PET_WORK;
            f.col = pet_work_col(p);
        }
        return f;
    }
    // Rest and eventually nap exactly where the chase ended. No timer
    // creates a new destination while the pointer is still.
    if (p->started && (hold || !input.active)) {
        return pet_move(p, dt, p->x, p->y, wx, wy, width, height,
                        scale, edge, paused, single_picture, true, 1);
    }

    // Number only the pets that can move. Reserve occupied edges on the
    // correct monitor, even while a neighbour is walking to its desk.
    int count = 0, index = 0, left = 0, right = 0;
    const Pet *anchors[PET_LIMIT] = {0};
    for (int j = 0; j < group->count; ++j) {
        const Pet *other = group->pets[j];
        if (!pet_parked(other)) {
            if (j == slot) index = count;
            if (group->target[j].anchor) anchors[count] = other;
            count++;
        } else if (other->wx == wx && other->wy == wy) {
            if (other->berth % 2) left = (int)fmax(left, (other->berth + 1)/2);
            else right = (int)fmax(right, other->berth/2);
        }
    }
    double hw = PET_WIDTH * scale / 2, hh = PET_HEIGHT * scale / 2;
    double lo = wx + hw, hi = fmax(lo, wx + width - hw);
    double top = wy + hh, bottom = fmax(top, wy + height - hh);
    double reserved = 2*hw*(left+right);
    if (reserved <= hi-lo) {
        lo += 2*hw*left;
        hi -= 2*hw*right;
    } else if (!edge && reserved > 0) {
        bottom = fmax(top, bottom - 2*hh);
    }

    // Each companion starts a beat later, then follows continuously.
    static const double delay[PET_LIMIT] = {0, .13, .08, .20, .16, .24};
    static const double pace[PET_LIMIT] = {1, .89, .95, .84, .92, .87};
    if (!target.set && clock - input.since < delay[index] && p->started && !paused) {
        return pet_move(p, dt, p->x, p->y, wx, wy, width, height,
                        scale, edge, false, single_picture, true, 1);
    }
    // Shift the group inside the usable area instead of stacking at corners.
    int cols = edge || count <= 3 ? count : (count + 1)/2;
    int row = index / cols, n = row ? count - cols : cols;
    double step = n > 1 ? fmin(158*scale, (hi-lo)/(n-1)) : 0;
    double span = step * (n-1);
    double origin = pet_clamp((input.sampled ? input.x : px) - span/2, lo, hi-span);
    double x = origin + step * (index % cols);
    double gap = count > cols ? fmin(2*hh, bottom-top) : 0;
    double y = (input.sampled ? input.y : py) + (n%2 ? 64 : 26)*scale;
    y = pet_clamp(y - gap/2, top, bottom-gap) + row*gap;
    // A call between two rows may make a pet in each row bounce.
    int anchor_index = -1;
    for (int j = 0; j < count; ++j) {
        if (!anchors[j]) continue;
        anchor_index = j;
        if (j / cols == row) break;
    }
    if (anchor_index >= 0) {
        const Pet *anchor = anchors[anchor_index];
        // A bouncing pet stays where it was. Align its row to that spot
        // instead of centring the row (and another pet) on the caller.
        int anchor_row = anchor_index / cols;
        if (row == anchor_row) {
            int col = index % cols, fixed = anchor_index % cols;
            origin = pet_clamp(anchor->x - fixed*step, lo, hi-span);
            // A manually placed pet near a wall may need a different
            // column. Leave the closest one empty, preserving roster order.
            int reserved_col = step > 0 ? (int)round(pet_clamp((anchor->x - origin)/step, 0, n-1)) : fixed;
            if (col > fixed) --col;
            if (col >= reserved_col) ++col;
            x = origin + col*step;
            y = anchor->y;
        } else {
            double direction = row > anchor_row ? 1 : -1;
            y = anchor->y + direction*gap;
            if (y < top || y > bottom) y = anchor->y - direction*gap;
        }
    }
    if (!p->started) {
        pet_tick(p, 0, x, y, wx, wy, width, height, scale, edge, true, single_picture);
        p->x = x;
        p->y = edge ? bottom : y;
    }
    PetFrame f = pet_move(p, dt, x, y, wx, wy, width, height, scale, edge,
                          paused, single_picture, true, pace[index]);
    if (!p->moving && !paused && fabs(px-p->x) > 5*scale) {
        p->left = f.left = px < p->x;
    }
    return f;
}
#endif
