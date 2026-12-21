#import <AppKit/AppKit.h>
#import <ImageIO/ImageIO.h>
#import <UniformTypeIdentifiers/UniformTypeIdentifiers.h>
#include <sys/stat.h>
#include "../companions.h"
#import "Screenshots.h"
#import "DeskTools.h"
#import "Awake.h"
#import "CartoonMaker.h"
#import "ActionWheel.h"
#import "Updates.h"

static void showShots(void) {
    [screenshotMenu() popUpMenuPositioningItem:nil atLocation:NSEvent.mouseLocation inView:nil];
}

@class SpriteView;
@protocol SpriteActions
- (void)toggleQuiet:(id)sender;
- (void)openWheelFor:(SpriteView *)sprite;
- (void)showControlsFor:(SpriteView *)sprite;
@end

// Selected bundled five-row sheets repurpose the normal run row.
typedef NS_ENUM(NSUInteger, RunStyle) { RunNormal, RunMotorbike, RunSwimming, RunBoxing };

// The animation clock samples at most 60 times per second. Keep the last
// 450 ms in screen points, independent of the pets' sizes and positions.
enum { WiggleSamples = 32 };
static const double WiggleCooldown = 2, WiggleQuiet = .20, BounceDuration = .36;
static const double LeapDeparture = .52, LeapArrival = .57;
typedef struct {
    NSPoint point;
    double time;
    unsigned parked; // which bikes were stationary before this sample
} WiggleSample;

typedef struct {
    WiggleSample history[WiggleSamples];
    int count;
    double clock, ready, lastMove, radius;
    NSPoint last, center;
    NSRect work;
    unsigned parked;
    BOOL locked, targeting;
} WiggleTracker;

static NSPoint wiggleVector(NSPoint from, NSPoint to) {
    return NSMakePoint(to.x - from.x, to.y - from.y);
}

static double wiggleDot(NSPoint a, NSPoint b) {
    return a.x*b.x + a.y*b.y;
}

// A → B → C → D. Require three substantial legs on the same axis and
// a turn of at least 120° at both B and C. B and C are actual extrema,
// so a long sweep with one reversal can never substitute for a wiggle.
static BOOL wiggleMatch(WiggleTracker *s, NSPoint d) {
    const double leg = 55;
    WiggleSample *h = s->history;
    for (int k = s->count - 2; k >= 2; --k) {
        NSPoint c = h[k].point, cd = wiggleVector(c, d);
        double third = hypot(cd.x, cd.y);
        if (third < leg) continue;
        for (int j = k-1; j >= 1; --j) {
            NSPoint b = h[j].point, bc = wiggleVector(b, c);
            double second = hypot(bc.x, bc.y);
            if (second < leg || wiggleDot(bc, cd) > -.5*second*third + 1e-8) continue;
            for (int i = j-1; i >= 0; --i) {
                NSPoint ab = wiggleVector(h[i].point, b);
                double first = hypot(ab.x, ab.y);
                if (first < leg || wiggleDot(ab, bc) > -first*fmax(leg, .5*second) + 1e-8 ||
                    wiggleDot(ab, cd) < first*leg - 1e-8) continue;
                // Check both sides of each turn. A point halfway down a
                // wide stroke would give a false center and unlock early.
                if (wiggleDot(ab, wiggleVector(h[j-1].point, b)) < 0 ||
                    wiggleDot(ab, wiggleVector(b, h[j+1].point)) > 0 ||
                    wiggleDot(ab, wiggleVector(h[k-1].point, c)) > 0 ||
                    wiggleDot(ab, wiggleVector(c, h[k+1].point)) < 0) continue;
                s->parked = h[i].parked;
                s->center = NSMakePoint((b.x + c.x)/2, (b.y + c.y)/2);
                s->radius = fmax(second/2, hypot(d.x - s->center.x, d.y - s->center.y)) + 48;
                return YES;
            }
        }
    }
    return NO;
}

static BOOL pointerWiggle(WiggleTracker *s, NSPoint p, NSRect work, double dt, BOOL enabled, unsigned parked) {
    const double window = .45;
    if (!enabled || dt <= 0 || dt > window || !NSEqualRects(s->work, work)) {
        *s = (WiggleTracker){.work=work};
        if (!enabled) return NO;
    }
    s->clock += dt;
    BOOL away = s->locked && hypot(p.x - s->center.x, p.y - s->center.y) > s->radius;
    if (away || hypot(p.x - s->last.x, p.y - s->last.y) >= 4) {
        s->last = p;
        s->lastMove = s->clock;
        // Stay aimed at the middle of a continuous wiggle, even when the
        // last stroke ends to one side. A new trip releases the target.
        if (!s->locked || away) s->targeting = NO;
    }
    if (s->locked) {
        if (!away && s->clock - s->lastMove < WiggleQuiet - 1e-8) return NO;
        s->locked = NO;
        s->count = 0;
    }
    WiggleSample *h = s->history;
    int skip = s->count == WiggleSamples ? 1 : 0;
    while (skip < s->count && s->clock - h[skip].time > window + 1e-8) ++skip;
    if (skip) {
        s->count -= skip;
        memmove(h, h + skip, s->count * sizeof *h);
    }
    if (s->count && NSEqualPoints(h[s->count-1].point, p)) --s->count;
    h[s->count++] = (WiggleSample){p, s->clock, parked};
    if (!wiggleMatch(s, p)) return NO;
    if (s->clock + 1e-8 < s->ready) {
        // Consume a rejected attempt without latching it. Its endpoint can
        // start the next gesture, but waiting alone cannot replay the call.
        h[0] = h[s->count-1];
        s->count = 1;
        return NO;
    }
    s->locked = YES;
    s->last = p;
    s->lastMove = s->clock;
    s->ready = s->clock + WiggleCooldown;
    s->targeting = YES;
    return YES;
}

// Keep sampling through the turns of a compact gesture, even if none
// of the pets has left its resting spot. Disabled trackers have no samples.
static double tickInterval(BOOL active, const WiggleTracker *s) {
    BOOL tracking = s->count && s->clock - s->lastMove < WiggleQuiet;
    return active || tracking ? 1.0 / 60 : 1.0 / 24;
}

@interface SpriteView : NSView {
    @public Pet motion;
}
@property(strong) NSArray<NSImage *> *frames;
@property(strong) NSArray<NSImage *> *peekStrip;
@property(nonatomic, strong) NSArray<NSImage *> *skateStrip;
@property(nonatomic, strong) NSArray<NSImage *> *leapStrip;
@property(nonatomic, strong) NSArray<NSImage *> *chibiStrip;
@property(nonatomic, strong) NSArray<NSImage *> *startStrip;
@property(nonatomic) RunStyle runStyle;
@property(copy) NSArray<NSImage *> *pictures;
@property(weak) NSMenu *controls;
@property(strong) NSImage *bed;
@property(strong) NSArray<NSImage *> *workStrip;
@property(strong) NSArray<NSImage *> *effects;
@property(weak) id<SpriteActions> actions;
@property(weak) SpriteView *partner;
@property BOOL hiddenForBreak, quiet;
@property(nonatomic) CGFloat peek;
@end

@implementation SpriteView {
    PetFrame _pose;
    NSImage *_effect;
    NSImage *_skateImage;
    double _skateTime, _runTime;
    BOOL _fastTravel;
    BOOL _skateLeft, _runActive, _runLeft, _leapLeft;
    BOOL _rollStart;
    double _guardTime;
    NSImage *_leapImage;
    NSPoint _leapOrigin;
    double _leapTime;
    int _boundsCount;
    BOOL _showChibi;
    NSImage *_startImage;
    double _startTime;
    NSPoint _startOrigin;
    BOOL _startLeft, _parkedStart, _called, _close;
    double _bounce;
}

- (void)setRunStyle:(RunStyle)style {
    _runStyle = style;
    _bounce = 0;
    _called = NO;
    // A replacement sheet inherits the previous pet's motion, including naps.
    if (style == RunMotorbike && pet_asleep(&motion)) pet_sleep(&motion, false);
    motion.stays_awake = style == RunMotorbike;
    _runActive = NO;
    _startImage = nil;
    _runTime = _fastTravel = 0;
}

- (BOOL)canSleep {
    return !motion.stays_awake;
}

- (BOOL)supportsFastMode {
    return _skateStrip != nil || _leapStrip != nil || _chibiStrip != nil || _runStyle != RunNormal;
}

- (void)setSkateStrip:(NSArray<NSImage *> *)strip {
    _skateStrip = strip.count == 3 * PET_COLS ? strip : nil;
    _skateImage = nil;
    _skateTime = 0;
    self.needsDisplay = YES;
}

- (void)setLeapStrip:(NSArray<NSImage *> *)strip {
    _leapStrip = strip.count == 3 * PET_COLS ? strip : nil;
    _leapImage = nil;
    self.needsDisplay = YES;
}

- (void)setChibiStrip:(NSArray<NSImage *> *)strip {
    _chibiStrip = strip.count == 3 * PET_COLS ? strip : nil;
    _showChibi = NO;
    self.needsDisplay = YES;
}

- (void)setStartStrip:(NSArray<NSImage *> *)strip {
    _startStrip = strip.count == PET_COLS ? strip : nil;
    _startImage = nil;
    self.needsDisplay = YES;
}

// Set the speed and destination before advancing physics. A near miss
// should make the pet hop in place, never send it past the pointer.
- (BOOL)prepareFollow:(PetTarget *)target tracker:(const WiggleTracker *)tracker
                 slot:(int)slot wiggle:(BOOL)wiggle following:(BOOL)following fast:(BOOL)fast
                scale:(double)scale edge:(BOOL)edge {
    BOOL free = following && self.supportsFastMode && !self.busy && !motion.scene;
    BOOL enabled = free && fast && motion.touch.state == PET_NONE && !motion.touch.remaining;
    if (!enabled || !tracker->targeting) _called = NO;
    if (!enabled) _bounce = 0;
    if (_leapImage) wiggle = NO;
    if (wiggle && enabled) {
        _called = YES;
        _parkedStart = (tracker->parked & (1u << slot)) != 0;
        NSPoint p = tracker->center;
        _close = hypot(p.x - motion.x, edge ? 0 : -p.y - motion.y) <= 98 * scale;
        _bounce = _close ? BounceDuration : 0;
        if (_close) {
            motion.rest = 0;
            motion.swat = NO;
        }
    }
    if (_called || _bounce > 0)
        *target = (PetTarget){.set=true, .hold=_close, .anchor=_close && _called,
                              .x=tracker->center.x, .y=-tracker->center.y};
    // After touchdown keep both the sprite and its underlying motion
    // planted through the change back. Resume walking from that same spot.
    if (enabled && _leapImage && _leapTime + 1e-8 >= pet_touchdown(_boundsCount))
        *target = (PetTarget){.set=true, .hold=true};
    // Once committed, keep the resolved destination (including each
    // companion's offset) through hover, reversal and the final glide.
    // A fresh gesture can still replace the trip. Dragging a pet cancels it.
    if (enabled && !wiggle && !target->hold && (_fastTravel || _leapImage))
        target->finish = true;
    BOOL rush = wiggle && enabled && !_close;
    motion.follow_speed = free ? (enabled && (rush || _fastTravel > 0) ? 570 : 195) : 0;
    return rush;
}

- (BOOL)bouncing { return _bounce > 0; }

// The visible panel holds at the start, then catches up with the live
// target. Clamp the anchor on display changes and respect the sill.
- (PetFrame)catchUp:(PetFrame)pose from:(NSPoint)origin scale:(double)scale progress:(double)t lift:(double)lift {
    double x = pet_clamp(origin.x, motion.wx, motion.wx + motion.width - PET_WIDTH * scale);
    double y = pet_clamp(origin.y, motion.wy, motion.wy + motion.height - PET_HEIGHT * scale);
    if (motion.edge) y = pose.y;
    double ease = t*t*(3 - 2*t);
    if (_leapImage && _boundsCount > 1) {
        double step = pet_phase(t * _boundsCount);
        ease = t + .32 * (step*step*(3-2*step) - step) / _boundsCount;
    }
    pose.x = round(x + ease*(pose.x - x));
    pose.y = round(fmax(motion.wy, y + ease*(pose.y - y) - lift));
    return pose;
}

// Keep the normal group target. Hold the visible, clickable panel while
// Sardaar changes into a Persian cat, then cover the trip in short bounds.
- (PetFrame)leapPose:(PetFrame)pose enabled:(BOOL)enabled wiggle:(BOOL)wiggle scale:(double)scale dt:(double)dt {
    if (wiggle && !_leapImage) _boundsCount = pet_bounds(&motion, pose, scale);
    const double landing = pet_touchdown(_boundsCount);
    double previous = _leapTime;
    if (_leapImage) {
        _leapTime += dt;
    } else {
        if (!wiggle) return pose;
        _leapLeft = pose.left;
        _leapTime = 0;
        _leapOrigin = NSMakePoint(pose.x, pose.y);
    }

    NSImage *image = nil;
    double time = _leapTime + 1e-8;
    if (enabled && time < landing) {
        if (time < LeapDeparture) {
            image = _leapStrip[(int)(time * PET_COLS / LeapDeparture)];
            pose = [self catchUp:pose from:_leapOrigin scale:scale progress:0 lift:0];
        } else {
            // At takeoff put the hidden anchor at the resolved landing
            // spot, even across a wide display. Only the eased arc is
            // visible, and the landing stays fixed until touchdown.
            if (previous + 1e-8 < LeapDeparture && motion.started && motion.moving) {
                motion.x = motion.target_x;
                motion.y = motion.target_y;
                motion.moving = motion.swat = false;
                motion.speed = motion.travel = 0;
                pose.x = round(motion.x - PET_WIDTH * scale / 2);
                pose.y = round(motion.y - PET_HEIGHT * scale / 2);
            }
            double t = (time - LeapDeparture) / (landing - LeapDeparture);
            double phase = pet_phase(t * _boundsCount);
            image = _leapStrip[PET_COLS + (int)(phase * PET_COLS)];
            double arc = (_boundsCount == 1 ? 40 : 25) * scale * 4*phase*(1-phase);
            pose = [self catchUp:pose from:_leapOrigin scale:scale progress:t lift:arc];
        }
        pose.left = _leapLeft;
    } else if (enabled && time < landing + LeapArrival) {
        image = _leapStrip[2 * PET_COLS + (int)((time - landing) * PET_COLS / LeapArrival)];
        pose.left = _leapLeft;
    }
    if (image != _leapImage) self.needsDisplay = YES;
    _leapImage = image;
    return pose;
}

- (uint32_t)boxingDraw {
    return arc4random_uniform(5);
}

- (PetFrame)boxingPose:(PetFrame)pose enabled:(BOOL)enabled wiggle:(BOOL)wiggle scale:(double)scale dt:(double)dt {
    if (!enabled) {
        _runActive = NO;
    } else if (wiggle) {
        _runActive = YES;
        _runLeft = pose.left;
        _runTime = _guardTime = 0;
        _startOrigin = NSMakePoint(pose.x, pose.y);
        _rollStart = _startStrip && [self boxingDraw] == 0;
    } else if (_runActive) {
        _runTime += dt;
    }

    // Complete one opener and one dash even when the underlying motion
    // arrives early. Only columns 7–12 repeat on longer trips.
    const double intro = _rollStart ? .60 : 7.0 / PET_COLS;
    const double dash = 6.0 / PET_COLS;
    double time = _runTime + 1e-8;
    if (_runActive && dt > 0 && time >= intro + dash) {
        if (motion.moving && !_fastTravel) {
            _runActive = NO;
        } else if (!motion.moving && !_guardTime) {
            _guardTime = _runTime;
            motion.swat = false;
        }
        if (_guardTime && time >= _guardTime + 3.0 / PET_COLS) _runActive = NO;
    }
    NSImage *image = nil;
    if (_runActive) {
        if (time >= intro && motion.moving && dt > 0) _runLeft = pose.left;
        pose.row = PET_RUN;
        pose.left = _runLeft;
        if (time < intro && _rollStart) {
            pose.col = (int)(time * PET_COLS / intro);
            image = _startStrip[pose.col];
        } else if (time < intro) {
            pose.col = (int)(time * PET_COLS);
        } else if (!_guardTime) {
            pose.col = 7 + (int)((time - intro) * PET_COLS) % 6;
        } else {
            pose.col = 13 + (int)((time - _guardTime) * PET_COLS);
        }
        if (time < intro + dash) {
            // Plant the punches. Travel partway during the shoulder roll,
            // leaving room for the first six running frames in either case.
            double t = fmax(0, (time - intro) / dash);
            if (_rollStart) t = .4 * fmin(1, time / intro) + .6 * t;
            pose = [self catchUp:pose from:_startOrigin scale:scale progress:t lift:0];
        }
    } else if (pose.row == PET_RUN) pose.row = PET_WALK;
    if (image != _startImage) self.needsDisplay = YES;
    _startImage = image;
    return pose;
}

- (PetFrame)movementPose:(PetFrame)pose following:(BOOL)following fast:(BOOL)fast wiggle:(BOOL)wiggle
                  paused:(BOOL)paused scale:(double)scale dt:(double)dt {
    if (!self.supportsFastMode || _pictures.count) return pose;
    dt = paused || motion.group_pointer.held ? 0 : pet_clamp(dt, 0, .08);
    BOOL enabled = following && fast && !self.busy && !motion.scene &&
                   motion.touch.state == PET_NONE && !motion.touch.remaining && pose.row != PET_NAP;
    wiggle = wiggle && enabled && dt > 0;
    // Face the destination before committing to a jump.
    if (wiggle && !motion.moving && motion.group_pointer.active &&
        fabs(motion.group_pointer.x - motion.x) > 8 * scale)
        pose.left = motion.group_pointer.x < motion.x;
    if (_bounce > 0) {
        _bounce = fmax(0, _bounce - dt);
        double t = _bounce / BounceDuration;
        pose.y = round(fmax(motion.wy, pose.y - 10 * scale * 4*t*(1-t)));
        pose.row = PET_IDLE;
    }
    // Travel ends at arrival. A duration cap would strand long calls
    // on wider displays and at smaller scales.
    _fastTravel = enabled && (wiggle || (_fastTravel && motion.moving && !self.bouncing));
    if (pose.row == PET_RUN && enabled && !_fastTravel) pose.row = PET_WALK;
    if (_chibiStrip) {
        // Keep the original full sheet for sleep, work and shared breaks.
        // The chibi idle clock also covers gaze, catch and pat reactions.
        BOOL show = !self.busy && !motion.scene && !pose.desk && !pose.bed;
        if (_showChibi != show) self.needsDisplay = YES;
        _showChibi = show;
        if (show && (pose.row == PET_LOOK || pose.row == PET_SWAT)) {
            pose.row = PET_IDLE;
            pose.col = (int)(pet_phase(motion.rest / 3.2) * PET_COLS);
        }
        if (!_leapStrip) return pose;
    }
    if (_leapStrip) return [self leapPose:pose enabled:enabled wiggle:wiggle scale:scale dt:dt];
    if (_runStyle == RunBoxing) return [self boxingPose:pose enabled:enabled wiggle:wiggle scale:scale dt:dt];
    if (_runStyle == RunSwimming) {
        // Husam completes full strokes, including a final glide.
        const double duration = .9;
        if (!enabled) {
            _runActive = NO;
        } else if (wiggle) {
            _runActive = YES;
            _runLeft = pose.left;
            _runTime = 0;
        } else if (_runActive && dt > 0) {
            _runTime += dt;
            if (_runTime + 1e-8 >= duration) {
                _runTime = fmax(0, _runTime - duration);
                _runActive = motion.moving && _fastTravel > 0;
            }
        }
        if (_runActive) {
            if (motion.moving && dt > 0) _runLeft = pose.left;
            pose.row = PET_RUN;
            pose.col = (int)floor(_runTime * PET_COLS / duration + 1e-8);
            pose.left = _runLeft;
        } else if (pose.row == PET_RUN) pose.row = PET_WALK;
        return pose;
    }
    if (_runStyle == RunMotorbike) {
        NSImage *image = nil;
        if (enabled && _startStrip && ((wiggle && _parkedStart) || _startImage)) {
            if (wiggle) {
                _startTime = 0;
                _startOrigin = NSMakePoint(pose.x, pose.y);
                _startLeft = pose.left;
            } else _startTime += dt;
            double time = _startTime + 1e-8;
            if (time < .48) {
                image = _startStrip[(int)(time * PET_COLS / .48)];
                double t = fmax(0, (time - .18) / .30);
                pose = [self catchUp:pose from:_startOrigin scale:scale progress:t lift:0];
                pose.left = _startLeft;
            }
        }
        if (image != _startImage) self.needsDisplay = YES;
        _startImage = image;
        if (pose.row == PET_WALK || pose.row == PET_RUN) {
            // Stay on the bike through braking. Drive the wheel by distance
            // so it stops exactly when the window does, even during a pause.
            pose.row = _fastTravel > 0 ? PET_RUN : PET_WALK;
            // Walking uses the regular planted-foot stride. The wheels
            // only turn during the ride, including its last braking frames.
            if (_fastTravel) pose.col = (int)(pet_phase(motion.travel / 140) * PET_COLS);
        }
        return pose;
    }
    if (pose.row == PET_RUN && !_fastTravel) pose.row = PET_WALK;
    NSImage *image = nil;
    if (enabled) {
        BOOL active = _skateImage != nil;
        if (active && !wiggle) {
            _skateTime += dt;
        } else if (wiggle) {
            active = YES;
            _skateTime = 0;
            _skateLeft = pose.left;
        }
        if (active) {
            // 8 approach frames, a 32-frame turn and 8 frames of glide.
            // Lock the facing through takeoff and landing so a pointer
            // reversal cannot mirror the skater halfway through a spin.
            int frame = (int)floor(_skateTime * 25 + 1e-8);
            if (frame < 8) {
                if (motion.moving) _skateLeft = pose.left;
                image = _skateStrip[frame];
            } else if (frame < 40) {
                image = _skateStrip[PET_COLS + frame - 8];
            } else if (_fastTravel && motion.moving) {
                image = _skateStrip[8 + (frame - 40) % 8];
            } else if (frame < 48) {
                image = _skateStrip.lastObject;
            }
            if (image && (frame < 40 || !motion.moving)) pose.left = _skateLeft;
        }
    }
    if (image != _skateImage) self.needsDisplay = YES;
    _skateImage = image;
    return pose;
}

- (void)showFrame:(PetFrame)pose {
    if (pose.desk && pose.row >= PET_SNACK && !self.supportsBreaks) {
        pose.row = PET_WORK;
        pose.col = pet_work_col(&motion);
    }
    int index = pet_effect(&motion);
    NSImage *effect = !_quiet && index >= 0 && (NSUInteger)index < _effects.count ? _effects[index] : nil;
    if (effect != _effect || pose.left != _pose.left || pose.bed != _pose.bed || pose.desk != _pose.desk || pose.row != _pose.row ||
        pose.col != _pose.col || pose.lift != _pose.lift) {
        self.needsDisplay = YES;
    }
    _effect = effect;
    _pose = pose;
}

- (BOOL)busy {
    return pet_parked(&motion);
}

- (BOOL)skating {
    return _skateImage != nil;
}

- (BOOL)swimming {
    return _runActive && _runStyle == RunSwimming;
}

- (BOOL)boxing {
    return _runActive && _runStyle == RunBoxing;
}

- (BOOL)leaping {
    return _leapImage != nil;
}

- (BOOL)startingBike {
    return _runStyle == RunMotorbike && _startImage != nil;
}

- (BOOL)performingTrick {
    // A long call can outlast the ignition or the skating strip.
    return (motion.moving && _fastTravel > 0) || self.bouncing || self.skating ||
           self.swimming || self.boxing || self.leaping || self.startingBike;
}

- (BOOL)supportsBreaks {
    return _frames.count >= PET_COLS * PET_SOCIAL_ROWS;
}

- (Pet *)partnerMotion {
    SpriteView *partner = _partner;
    return partner ? &partner->motion : NULL;
}

- (BOOL)canTakeBreak {
    return self.supportsBreaks && pet_can_break(&motion, self.partnerMotion);
}

- (BOOL)onBreak {
    return _pose.row == PET_SNACK || _pose.row == PET_SHOULDERS;
}

// Paired atlases contain the same two-character break animation. Compare
// just one cutout when selecting a pet, never in the animation loop.
- (BOOL)sharesBreakWith:(SpriteView *)other {
    if (!self.supportsBreaks || !other.supportsBreaks) return NO;
    NSUInteger snack = PET_COLS * PET_SNACK;
    return [_frames[snack].TIFFRepresentation isEqualToData:other.frames[snack].TIFFRepresentation];
}

- (NSImage *)deskOverlay {
    // Sheets with a work row paint the whole scene themselves. Earlier sheets and
    // single photos borrow the bundled desk and laptop as a foreground.
    if (!_pose.desk || _frames.count >= PET_COLS * PET_WORK_ROWS) return nil;
    return _workStrip[_pose.col];
}

- (NSImage *)currentImage {
    if (_quiet && !_pictures.count) {
        NSArray *sheet = _peekStrip ?: _chibiStrip ?: _frames;
        return sheet[_pose.col];
    }
    if (_pictures.count) return _pictures[pet_picture_index(_pose, (int)_pictures.count)];
    if (_skateImage) return _skateImage;
    if (_leapImage) return _leapImage;
    if (_startImage) return _startImage;
    if (_showChibi && _pose.row <= PET_RUN) return _chibiStrip[_pose.row * PET_COLS + _pose.col];
    if (_peekStrip && _peek >= .60 && _pose.row == PET_IDLE) return _peekStrip[_pose.col];
    // The matching idle column also handles a change to a shorter sheet
    // between two ticks, before the next hover hit test.
    NSUInteger index = _pose.row * PET_COLS + _pose.col;
    return index < _frames.count ? _frames[index] : _frames[_pose.col];
}

- (void)setPeek:(CGFloat)value {
    if (_peek == value) return;
    _peek = value;
    self.needsDisplay = YES;
}

- (NSRect)imageRect {
    NSRect dest = self.bounds;
    CGFloat scale = dest.size.width / PET_WIDTH;
    if (_pictures.count) {
        NSSize size = self.currentImage.size;
        CGFloat fit = scale * MIN(132 / size.width, (_pose.bed ? 110 : 116) / size.height);
        dest = NSMakeRect((dest.size.width - size.width * fit) / 2, 6 * scale + _pose.lift,
                          size.width * fit, size.height * fit);
    }
    if (_pose.bed) {
        CGFloat snuggle = pet_snuggle(&motion);
        dest.origin.x += .6 * snuggle * scale;
        dest.origin.y += (9 - snuggle) * scale;
    }
    if (_peek > 0) {
        // Slide the body below the bottom of the clipped view. Both drawing
        // and hit testing use this same eased transform, including mirroring.
        CGFloat t = _peek * _peek * (3 - 2 * _peek);
        NSSize size = dest.size;
        CGFloat factor = 1 - .26 * t;
        CGFloat reveal = _pictures.count ? .56 * size.height :
            (_runStyle == RunMotorbike ? 51 : _runStyle == RunBoxing ? 56 :
             _runStyle == RunSwimming || _chibiStrip ? 57 : _skateStrip ? 60 : 56) * scale;
        if (_peekStrip) {
            // The cat's tail stands higher than its ears. Duck under the edge
            // before reappearing as the separate, front-facing head.
            CGFloat part = _peek < .60 ? _peek / .60 : (_peek - .60) / .40;
            CGFloat eased = part * part * (3 - 2 * part);
            reveal = _peek < .60 ? size.height * (1-eased) : 60 * scale * eased;
            t = 1;
        }
        dest.size = NSMakeSize(size.width * factor, size.height * factor);
        dest.origin.x += (size.width - dest.size.width) / 2;
        dest.origin.y = NSMinY(dest) * (1-t) + (reveal - size.height) * factor * t;
    }
    return dest;
}

// Lean in from below the desktop edge. Transform the entire figure about
// a point just under the chin and invert that same transform for clicks.
- (CGAffineTransform)peekTransform {
    CGFloat t = _peek*_peek*(3-2*_peek);
    CGFloat k = NSWidth(self.bounds)/PET_WIDTH;
    CGFloat angle = -t * (17 + 2*sin(_pose.col * M_PI / 8)) * M_PI / 180;
    CGAffineTransform pose = CGAffineTransformMakeTranslation((80+8*t)*k, 0);
    return CGAffineTransformTranslate(CGAffineTransformRotate(pose,angle),-80*k,0);
}

- (BOOL)overPet:(NSPoint)p {
    if (!NSPointInRect(p, self.bounds)) return NO;
    if (_pose.left) p.x = self.bounds.size.width - p.x;
    if (_peek) p = CGPointApplyAffineTransform(p, CGAffineTransformInvert(self.peekTransform));
    NSRect point = NSMakeRect(p.x, p.y, 1, 1);
    return [self.currentImage hitTestRect:point withImageDestinationRect:self.imageRect context:nil hints:nil flipped:NO]
        || [self.deskOverlay hitTestRect:point withImageDestinationRect:self.bounds context:nil hints:nil flipped:NO]
        || (_pose.bed && [_bed hitTestRect:point withImageDestinationRect:self.bounds context:nil hints:nil flipped:NO]);
}

- (BOOL)hoveredAt:(NSPoint)point {
    return !_hiddenForBreak && self.window.isVisible && motion.started &&
        [self overPet:[self.window convertPointFromScreen:point]];
}

- (BOOL)acceptsFirstMouse:(NSEvent *)event { return YES; }

- (BOOL)isAccessibilityElement { return YES; }
- (NSString *)accessibilityRole { return NSAccessibilityButtonRole; }
- (NSString *)accessibilityLabel { return @"Pet, open action wheel"; }
- (NSString *)accessibilityHelp {
    return _peek ? @"Click to pop up, drag to move, or hold to open the action wheel."
                 : @"Click to pet, drag to move, or hold to open the action wheel.";
}

- (void)showWheel {
    [_actions openWheelFor:self];
}

- (BOOL)accessibilityPerformPress {
    dispatch_async(dispatch_get_main_queue(), ^{ [self showWheel]; });
    return YES;
}

- (BOOL)accessibilityPerformShowMenu {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self.actions showControlsFor:self];
    });
    return YES;
}

- (void)mouseDown:(NSEvent *)event {
    if ((!_quiet && _hiddenForBreak) || ![self overPet:[self convertPoint:event.locationInWindow fromView:nil]]) return;
    if (_quiet) { [_actions toggleQuiet:nil]; return; }
    NSPoint point = [self.window convertPointToScreen:event.locationInWindow];
    if (self.leaping || self.startingBike || self.boxing) {
        // A drag starts at the visible pet, even while catching up.
        motion.x = NSMidX(self.window.frame);
        motion.y = -NSMidY(self.window.frame);
        motion.speed = motion.travel = 0;
        motion.moving = motion.swat = false;
    }
    pet_press_begin(&motion, event.timestamp, point.x, -point.y);
}

// Track in desktop coordinates. The window itself moves under a drag, so
// distances measured in its local coordinates would reset on every frame.
- (void)updatePressAt:(NSPoint)point time:(double)now released:(BOOL)released {
    int action = pet_press_update(&motion, now, point.x, -point.y, released);
    if (action == PET_HOLD) {
        [self showWheel];
    } else if (action == PET_DRAG || action == PET_DROP) {
        NSRect work = workAreaAt(point);
        pet_drag_to(&motion, point.x, -point.y, NSMinX(work), -NSMaxY(work),
                    NSWidth(work), NSHeight(work), NSWidth(self.bounds) / PET_WIDTH);
    }
}

- (void)mouseDragged:(NSEvent *)event {
    [self updatePressAt:[self.window convertPointToScreen:event.locationInWindow] time:event.timestamp released:NO];
}

- (void)mouseUp:(NSEvent *)event {
    [self updatePressAt:[self.window convertPointToScreen:event.locationInWindow] time:event.timestamp released:YES];
}

- (void)checkHoldAt:(NSPoint)point time:(double)now down:(BOOL)down {
    if (motion.touch.state == PET_NONE) return;
    if (down) {
        [self updatePressAt:point time:now released:NO];
    } else if (now > motion.touch.since + PET_HOLD_SECONDS + .1) {
        // If macOS intercepted the release, never synthesize a tap or open a
        // wheel. Allow queued mouse-up events to arrive with their timestamps.
        pet_press_cancel(&motion);
    }
}

- (void)rightMouseDown:(NSEvent *)event {
    if (motion.touch.state != PET_NONE) pet_press_cancel(&motion);
    if ([self overPet:[self convertPoint:event.locationInWindow fromView:nil]]) {
        [self.actions showControlsFor:self];
    }
}

- (void)drawRect:(NSRect)dirty {
    NSRectFillUsingOperation(dirty, NSCompositingOperationClear);
    NSRectClip(self.bounds);
    if (_pose.left || _peek) [NSGraphicsContext saveGraphicsState];
    if (_pose.left) {
        CGContextRef ctx = NSGraphicsContext.currentContext.CGContext;
        CGContextTranslateCTM(ctx, self.bounds.size.width, 0);
        CGContextScaleCTM(ctx, -1, 1);
    }
    if (_peek) CGContextConcatCTM(NSGraphicsContext.currentContext.CGContext,self.peekTransform);
    if (_pose.bed) [_bed drawInRect:self.bounds];
    [self.currentImage drawInRect:self.imageRect fromRect:NSZeroRect
                       operation:NSCompositingOperationSourceOver fraction:1];
    [self.deskOverlay drawInRect:self.bounds];
    if (_pose.left || _peek) [NSGraphicsContext restoreGraphicsState];
    // Reactions stay upright and never enlarge the clickable silhouette.
    [_effect drawInRect:self.bounds];
}
@end

// Each pet keeps its own panel, artwork, motion and mode, even on promotion.
static NSPanel *petPanel(SpriteView *sprite) {
    NSPanel *panel = [[NSPanel alloc] initWithContentRect:sprite.bounds
        styleMask:NSWindowStyleMaskBorderless | NSWindowStyleMaskNonactivatingPanel
        backing:NSBackingStoreBuffered defer:NO];
    panel.hidesOnDeactivate = NO;
    panel.releasedWhenClosed = NO;
    panel.opaque = NO;
    panel.backgroundColor = NSColor.clearColor;
    panel.hasShadow = NO;
    panel.ignoresMouseEvents = YES;
    panel.level = NSFloatingWindowLevel;
    panel.collectionBehavior = NSWindowCollectionBehaviorCanJoinAllSpaces |
        NSWindowCollectionBehaviorFullScreenAuxiliary | NSWindowCollectionBehaviorIgnoresCycle;
    panel.contentView = sprite;
    return panel;
}

@interface Companion : NSObject
@property(strong) NSPanel *panel;
@property(copy) NSURL *url;
@property(readonly) SpriteView *view;
@end
@implementation Companion
- (SpriteView *)view { return (SpriteView *)_panel.contentView; }
@end

// Inspect only headers at startup. Decode a sheet when its pet is selected.
static NSArray<NSURL *> *petAtlases(NSURL *folder) {
    NSArray *files = [NSFileManager.defaultManager contentsOfDirectoryAtURL:folder
        includingPropertiesForKeys:@[] options:NSDirectoryEnumerationSkipsHiddenFiles error:nil];
    NSMutableArray<NSURL *> *atlases = [NSMutableArray array];
    for (NSURL *url in files) {
        struct stat info;
        if (![url.pathExtension.lowercaseString isEqual:@"png"] ||
            lstat(url.fileSystemRepresentation, &info) || !S_ISREG(info.st_mode) ||
            (info.st_flags & SF_DATALESS)) continue;
        CGImageSourceRef source = CGImageSourceCreateWithURL((__bridge CFURLRef)url, NULL);
        if (!source) continue;
        if (isPetSheet(source)) [atlases addObject:url];
        CFRelease(source);
    }
    return [atlases sortedArrayUsingComparator:^NSComparisonResult(NSURL *a, NSURL *b) {
        return [a.lastPathComponent localizedStandardCompare:b.lastPathComponent];
    }];
}

// Decode the large PNG once. Drawing its subrects directly with NSImage can
// otherwise decode and scale the entire sheet on every animation tick.
static NSArray<NSImage *> *spriteCells(CGImageRef png, int w, int h) {
    if (!png) return nil;
    const int width = (int)CGImageGetWidth(png), height = (int)CGImageGetHeight(png);
    const int columns = width / w;
    const NSUInteger count = columns * (height / h);
    CGColorSpaceRef rgb = CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
    CGContextRef bitmap = CGBitmapContextCreate(NULL, width, height, 8, 0, rgb,
                           kCGBitmapByteOrder32Little | kCGImageAlphaPremultipliedFirst);
    CGColorSpaceRelease(rgb);
    if (!bitmap) return nil;
    CGContextDrawImage(bitmap, CGRectMake(0, 0, width, height), png);
    CGImageRef sheet = CGBitmapContextCreateImage(bitmap);
    CGContextRelease(bitmap);
    if (!sheet) return nil;
    NSMutableArray *frames = [NSMutableArray arrayWithCapacity:count];
    for (NSUInteger i = 0; i < count; i++) {
        CGRect rect = CGRectMake(i % columns * w, i / columns * h, w, h);
        CGImageRef frame = CGImageCreateWithImageInRect(sheet, rect);
        if (!frame) break;
        [frames addObject:[[NSImage alloc] initWithCGImage:frame size:NSZeroSize]];
        CGImageRelease(frame);
    }
    CGImageRelease(sheet);
    return frames.count == count ? frames : nil;
}

// A zero row count accepts any supported pet sheet. Shared artwork has
// a fixed row count and uses the same 16-column cell layout.
static NSArray<NSImage *> *readSprites(NSURL *url, int rows) {
    if (!url) return nil;
    CGImageSourceRef source = CGImageSourceCreateWithURL((__bridge CFURLRef)url, NULL);
    if (!source) return nil;
    BOOL valid = rows ? spriteRows(source) == rows : isPetSheet(source);
    CGImageRef png = valid ? CGImageSourceCreateImageAtIndex(source, 0, NULL) : NULL;
    CFRelease(source);
    if (!png) return nil;
    NSArray *frames = spriteCells(png, PET_WIDTH * 2, PET_HEIGHT * 2);
    CGImageRelease(png);
    return frames;
}

static NSArray<NSImage *> *readFrames(NSURL *url) {
    return readSprites(url, 0);
}

// A local cartoon can share a preset's title. Attach the extra animations
// only to the bundled sheets they were drawn for.
static NSArray<NSImage *> *readActionStrip(NSURL *url, NSURL *resources, NSString *pet, NSString *strip) {
    NSURL *illustration = [resources URLByAppendingPathComponent:pet];
    if (![url.path isEqualToString:illustration.path]) return nil;
    return readSprites([resources URLByAppendingPathComponent:strip], 3);
}

static BOOL loadArtFromResources(SpriteView *view, NSURL *url, NSURL *resources) {
    NSArray *frames = readFrames(url);
    if (!frames) return NO;
    view.frames = frames;
    view.pictures = nil;
    view.skateStrip = readActionStrip(url, resources, @"pets/Ittisak (Cute).png", @"ittisak-skating.png");
    view.leapStrip = readActionStrip(url, resources, @"pets/Sardaar (Real).png", @"sardaar-persian.png");
    view.chibiStrip = readActionStrip(url, resources, @"pets/Sardaar (Real).png", @"sardaar-chibi.png");
    RunStyle style = RunNormal;
    if (frames.count == PET_ROWS * PET_COLS) {
        if ([url.path isEqualToString:[resources URLByAppendingPathComponent:@"pets/Nasser (Rider).png"].path])
            style = RunMotorbike;
        else if ([url.path isEqualToString:[resources URLByAppendingPathComponent:@"pets/Husam (Swimmer).png"].path])
            style = RunSwimming;
        else if ([url.path isEqualToString:[resources URLByAppendingPathComponent:@"pets/Houfu (Fighter).png"].path])
            style = RunBoxing;
    }
    view.runStyle = style;
    NSString *start = style == RunMotorbike ? @"nasser-start.png" : style == RunBoxing ? @"houfu-roll.png" : nil;
    view.startStrip = start ? readSprites([resources URLByAppendingPathComponent:start], 1) : nil;
    NSURL *cat = [resources URLByAppendingPathComponent:@"miso.png"];
    view.peekStrip = [url.path isEqualToString:cat.path] ?
        readSprites([resources URLByAppendingPathComponent:@"peek.png"], 1) : nil;
    view.needsDisplay = YES;
    return YES;
}

static BOOL loadArt(SpriteView *view, NSURL *url) {
    return loadArtFromResources(view, url, NSBundle.mainBundle.resourceURL);
}

// Keep just a small, orientation-correct copy in memory for this session.
static NSImage *readPicture(NSURL *url) {
    CGImageSourceRef source = CGImageSourceCreateWithURL((__bridge CFURLRef)url, NULL);
    if (!source) return nil;
    NSDictionary *options = @{
        (id)kCGImageSourceCreateThumbnailFromImageAlways: @YES,
        (id)kCGImageSourceCreateThumbnailWithTransform: @YES,
        (id)kCGImageSourceThumbnailMaxPixelSize: @512
    };
    CGImageRef thumb = CGImageSourceCreateThumbnailAtIndex(source, 0, (__bridge CFDictionaryRef)options);
    CFRelease(source);
    if (!thumb) return nil;
    NSImage *image = [[NSImage alloc] initWithCGImage:thumb size:NSZeroSize];
    CGImageRelease(thumb);
    return image;
}

static NSImage *menuIcon(void) {
    NSImage *icon = [NSImage imageWithSize:NSMakeSize(20, 18) flipped:YES drawingHandler:^BOOL(__unused NSRect rect) {
        CGContextRef c = NSGraphicsContext.currentContext.CGContext;
        CGContextSetGrayFillColor(c, 0, 1);
        CGContextSetGrayStrokeColor(c, 0, 1);
        CGContextSetLineJoin(c, kCGLineJoinRound);
        CGContextSetLineWidth(c, 1.4);
        CGContextMoveToPoint(c, 3, 8);
        CGContextAddLineToPoint(c, 3, 2);
        CGContextAddLineToPoint(c, 7.6, 4.9);
        CGContextAddQuadCurveToPoint(c, 10, 4.2, 12.4, 4.9);
        CGContextAddLineToPoint(c, 17, 2);
        CGContextAddLineToPoint(c, 17, 8);
        CGContextAddCurveToPoint(c, 20, 18.5, 0, 18.5, 3, 8);
        CGContextDrawPath(c, kCGPathFillStroke);
        CGContextSetBlendMode(c, kCGBlendModeClear);
        CGContextFillEllipseInRect(c, CGRectMake(5.5, 8, 2.2, 3));
        CGContextFillEllipseInRect(c, CGRectMake(12.3, 8, 2.2, 3));
        CGContextFillEllipseInRect(c, CGRectMake(8.8, 11.3, 2.4, 1.6));
        return YES;
    }];
    icon.template = YES;
    return icon;
}

@interface Miso : NSObject <NSApplicationDelegate, NSMenuItemValidation, SpriteActions>
@end

@implementation Miso {
    NSPanel *_panel;
    ActionWheel *_wheel;
    MisoDeskTools *_deskTools;
    MisoAwake *_awake;
    NSTimer *_quietTimer, *_focusTimer;
    NSMenuItem *_quietItem, *_focusItem, *_focusStop, *_awakeItem, *_awakeStop;
    __weak SpriteView *_focusPet;
    BOOL _focusOwnsWork;
    NSMenu *_sizes;
    NSWindow *_editor;
    SpriteView *_sprite;
    NSStatusItem *_status;
    MisoUpdates *_updates;
    NSMutableArray<NSMenuItem *> *_presets;
    NSMutableArray<Companion *> *_companions;
    NSMenuItem *_companionsItem, *_edgeItem, *_clicksItem, *_fastItem;
    NSMenuItem *_pauseItem, *_sleepItem, *_workItem, *_breakItem, *_peekItem, *_followItem;
    NSTimer *_timer;
    double _lastTick, _scale, _groupTime;
    WiggleTracker _wiggleTracker;
    BOOL _edge, _paused, _ignoreClicks, _cornerPeek, _fastMode, _mouseButtonDown;
}

- (instancetype)init {
    self = [super init];
    if (self) _fastMode = YES;
    return self;
}

- (NSMenuItem *)item:(NSString *)title action:(SEL)action {
    NSMenuItem *item = [[NSMenuItem alloc] initWithTitle:title action:action keyEquivalent:@""];
    item.target = self;
    return item;
}

- (void)addPreset:(NSString *)title url:(NSURL *)url {
    NSMenuItem *item = [self item:title action:@selector(usePet:)];
    item.representedObject = url;
    [_presets addObject:item];
}

- (void)reloadPresets:(NSMenu *)menu resources:(NSURL *)resources local:(NSURL *)local {
    NSInteger index = _presets.count ? [menu indexOfItem:_presets.firstObject] : menu.numberOfItems;
    for (NSMenuItem *item in _presets) [menu removeItem:item];
    _presets = [NSMutableArray array];
    [self addPreset:@"Miso the Cat" url:[resources URLByAppendingPathComponent:@"miso.png"]];
    [self addPreset:@"Maple the Bear" url:[resources URLByAppendingPathComponent:@"bear.png"]];
    // A saved cartoon takes precedence over a bundled namesake after an update.
    NSMutableSet *names = [NSMutableSet setWithObjects:@"miso the cat", @"maple the bear", nil];
    NSURL *extras = [resources URLByAppendingPathComponent:@"pets" isDirectory:YES];
    for (NSURL *folder in @[local, extras]) {
        for (NSURL *url in petAtlases(folder)) {
            NSString *title = url.lastPathComponent.stringByDeletingPathExtension;
            NSString *key = title.precomposedStringWithCanonicalMapping.lowercaseString;
            if ([names containsObject:key]) continue;
            [names addObject:key];
            [self addPreset:title url:url];
        }
    }
    for (NSMenuItem *item in _presets) [menu insertItem:item atIndex:index++];
}

- (void)reloadPresets:(NSMenu *)menu {
    [self reloadPresets:menu resources:NSBundle.mainBundle.resourceURL local:petsFolder()];
}

- (void)makeMenu {
    _status = [NSStatusBar.systemStatusBar statusItemWithLength:NSVariableStatusItemLength];
    _status.button.image = menuIcon();
    _status.button.toolTip = @"Miso — change pets, pause or quit";
    _status.button.accessibilityLabel = @"Miso";

    NSMenu *menu = [NSMenu new];
    [self addTools:menu];
    [menu addItem:NSMenuItem.separatorItem];
    _clicksItem = [self item:@"Ignore Pet Clicks" action:@selector(toggleClicks:)];
    [menu addItem:_clicksItem];
    [menu addItem:NSMenuItem.separatorItem];
    _peekItem = [self item:@"Corner Peek" action:@selector(changeMovement:)];
    _peekItem.tag = 1;
    _peekItem.toolTip = @"Tuck into the corner after six seconds. Click a head to say hello.";
    _followItem = [self item:@"Follow Pointer" action:@selector(changeMovement:)];
    [menu addItem:_peekItem];
    [menu addItem:_followItem];
    [self addModeItems:menu];
    _edgeItem = [self item:@"Stay Along Bottom Edge" action:@selector(toggleEdge:)];
    [menu addItem:_edgeItem];
    [self updateMovementItems];
    _sizes = [NSMenu new];
    for (NSNumber *percent in @[@75, @100, @150]) {
        NSString *title = [NSString stringWithFormat:@"%@%%", percent];
        NSMenuItem *size = [self item:title action:@selector(changeSize:)];
        size.tag = percent.integerValue;
        size.state = size.tag == 100;
        [_sizes addItem:size];
    }
    [menu addItemWithTitle:@"Size" action:nil keyEquivalent:@""].submenu = _sizes;
    [menu addItem:NSMenuItem.separatorItem];
    _companionsItem = [menu addItemWithTitle:@"Companions" action:nil keyEquivalent:@""];
    [menu addItemWithTitle:@"Main Pet" action:nil keyEquivalent:@""];
    [self reloadPresets:menu];
    [menu addItem:[self item:@"Choose Pictures…" action:@selector(choosePictures:)]];
    [menu addItem:[self item:@"Make a Cartoon…" action:@selector(makeCartoon:)]];
    [menu addItem:NSMenuItem.separatorItem];
    _updates = [[MisoUpdates alloc] initWithMenu:menu button:_status.button];
    [menu addItem:NSMenuItem.separatorItem];
    [menu addItemWithTitle:@"Quit Miso" action:@selector(terminate:) keyEquivalent:@"q"].target = NSApp;
    _status.menu = menu;
    _sprite.controls = menu;
}

- (void)addModeItems:(NSMenu *)menu {
    _fastItem = [self item:@"Fast mode" action:@selector(toggleFastMode:)];
    _fastItem.indentationLevel = 1;
    _fastItem.toolTip = @"Wiggle the pointer back and forth in three short strokes, at least 55 points each in 0.45 seconds total. Nearby pets bounce. Pause briefly or move away, then call again after 2 seconds.";
    [menu addItem:_fastItem];
    _pauseItem = [self item:@"Pause Chasing" action:@selector(pause:)];
    _sleepItem = [self item:@"Sleep Mode" action:@selector(toggleSleep:)];
    _workItem = [self item:@"Working Mode" action:@selector(toggleWork:)];
    _breakItem = [self item:@"Take a Break Together" action:@selector(takeBreak:)];
    _breakItem.hidden = YES;
    [menu addItem:_pauseItem];
    [menu addItem:_sleepItem];
    [menu addItem:_workItem];
    [menu addItem:_breakItem];
    [self updateMovementItems];
    [self bindModes:menu to:_sprite];
}

// A menu item carries the pet that opened it. The menu bar always targets
// the main view, even when a companion's wheel has just been dismissed.
- (void)bindModes:(NSMenu *)menu to:(SpriteView *)sprite {
    for (NSMenuItem *item in menu.itemArray) {
        if (item.action == @selector(toggleSleep:)) {
            item.hidden = !sprite.canSleep;
            item.title = sprite->motion.sleeping ? @"Wake Up" : @"Sleep Mode";
        } else if (item.action == @selector(toggleWork:))
            item.title = sprite->motion.working ? @"Stop Working" : @"Working Mode";
        else if (item.action == @selector(takeBreak:))
            item.hidden = !sprite.canTakeBreak;
        else continue;
        item.representedObject = sprite;
    }
}

- (NSMenu *)controlsFor:(SpriteView *)sprite {
    if (sprite == _sprite) return _sprite.controls;
    NSMenu *menu = [_sprite.controls copy];
    [self bindModes:menu to:sprite];
    return menu;
}

- (void)showControlsFor:(SpriteView *)sprite {
    [[self controlsFor:sprite] popUpMenuPositioningItem:nil atLocation:NSEvent.mouseLocation inView:nil];
}

- (BOOL)anyPetBusy {
    if (_sprite.busy) return YES;
    for (Companion *pet in _companions) if (pet.view.busy) return YES;
    return NO;
}

// Reopening the app is a fallback when the menu bar is crowded.
- (BOOL)applicationShouldHandleReopen:(NSApplication *)app hasVisibleWindows:(BOOL)visible {
    if (_editor) {
        [_editor makeKeyAndOrderFront:nil];
    } else if (!app.modalWindow) {
        [_status.menu popUpMenuPositioningItem:nil atLocation:NSEvent.mouseLocation inView:nil];
    }
    return NO;
}

- (void)refresh {
    [_timer invalidate];
    _wiggleTracker = (WiggleTracker){0};
    if (_editor || _wheel) return;
    _updates.deferred = NO;
    _lastTick = NSProcessInfo.processInfo.systemUptime;
    [self tick:nil];
}

- (void)recentScreenshots:(NSMenuItem *)sender {
    showShots();
}

- (Companion *)companionForURL:(NSURL *)url {
    for (Companion *pet in _companions) if ([pet.url isEqual:url]) return pet;
    return nil;
}

- (BOOL)hasSprite:(SpriteView *)sprite {
    if (!sprite) return NO;
    if (sprite == _sprite) return YES;
    for (Companion *pet in _companions) if (pet.view == sprite) return YES;
    return NO;
}

- (void)pairBreaks {
    NSMutableArray *views = [NSMutableArray arrayWithObject:_sprite];
    _sprite.partner = nil;
    for (Companion *pet in _companions) {
        SpriteView *view = pet.view;
        view.partner = nil;
        for (SpriteView *other in views) {
            if (!other.partner && [view sharesBreakWith:other]) {
                view.partner = other;
                other.partner = view;
                break;
            }
        }
        [views addObject:view];
    }
    [self updateMovementItems];
}

- (NSMenu *)companionMenu {
    NSMenu *menu = [NSMenu new];
    menu.autoenablesItems = NO;
    NSMenu *mainMenu = [NSMenu new];
    [menu addItemWithTitle:@"Main Pet" action:nil keyEquivalent:@""].submenu = mainMenu;
    [menu addItem:NSMenuItem.separatorItem];
    [menu addItemWithTitle:@"Choose Companions" action:nil keyEquivalent:@""].enabled = NO;
    BOOL hasMain = NO;
    for (NSMenuItem *preset in _presets) {
        BOOL main = preset.state == NSControlStateValueOn;
        hasMain |= main;
        [mainMenu addItem:[preset copy]];
        NSString *title = main ? [preset.title stringByAppendingString:@" (main)"] : preset.title;
        NSMenuItem *item = [self item:title action:@selector(toggleCompanion:)];
        item.representedObject = preset.representedObject;
        item.state = main || [self companionForURL:item.representedObject] != nil;
        item.enabled = !main && (item.state || _companions.count < PET_LIMIT - 1);
        [menu addItem:item];
    }
    if (!hasMain) {
        [mainMenu insertItemWithTitle:@"Your Picture" action:nil keyEquivalent:@"" atIndex:0].state = NSControlStateValueOn;
        NSMenuItem *picture = [menu insertItemWithTitle:@"Your Picture (main)" action:nil keyEquivalent:@"" atIndex:3];
        picture.state = NSControlStateValueOn;
        picture.enabled = NO;
    }
    // A promoted companion can leave a session-only picture in its old slot.
    // Use the live object so no private image path has to be stored.
    NSUInteger pictured = !hasMain;
    for (Companion *pet in _companions) {
        if (pet.url) continue;
        ++pictured;
        NSString *title = pictured == 1 ? @"Your Picture" : [NSString stringWithFormat:@"Your Picture %lu", pictured];
        NSMenuItem *use = [self item:title action:@selector(usePet:)];
        NSMenuItem *toggle = [self item:title action:@selector(toggleCompanion:)];
        use.representedObject = toggle.representedObject = pet;
        toggle.state = NSControlStateValueOn;
        [mainMenu addItem:use];
        [menu addItem:toggle];
    }
    [menu addItem:NSMenuItem.separatorItem];
    NSUInteger available = mainMenu.numberOfItems - 1;
    if (available < PET_LIMIT) {
        NSMenuItem *all = [self item:@"All Pets" action:@selector(allPets:)];
        all.enabled = _companions.count < available;
        [menu addItem:all];
    }
    NSMenuItem *alone = [self item:@"Just One Pet" action:@selector(justOnePet:)];
    alone.enabled = _companions.count > 0;
    [menu addItem:alone];
    return menu;
}

- (void)showSprite:(SpriteView *)sprite {
    [sprite.window orderFrontRegardless];
}

- (void)removeCompanion:(Companion *)pet {
    if (_focusPet == pet.view) [self endFocus:NO];
    pet_press_cancel(&pet.view->motion);
    [pet.panel close];
    [_companions removeObject:pet];
    [self pairBreaks];
}

- (BOOL)addCompanion:(NSURL *)url {
    if (!url || [self companionForURL:url] || _companions.count >= PET_LIMIT - 1) return NO;
    for (NSMenuItem *item in _presets)
        if (item.state && [item.representedObject isEqual:url]) return NO;
    SpriteView *view = [[SpriteView alloc] initWithFrame:_sprite.bounds];
    if (!loadArt(view, url)) return NO;
    view.controls = _sprite.controls;
    view.actions = self;
    view.bed = _sprite.bed;
    view.workStrip = _sprite.workStrip;
    view.effects = _sprite.effects;
    Companion *pet = [Companion new];
    pet.url = url;
    pet.panel = petPanel(view);
    if (!_companions) _companions = [NSMutableArray array];
    if (!_companions.count) _groupTime = 0;
    [_companions addObject:pet];
    [self pairBreaks];
    return YES;
}

- (void)allPets:(NSMenuItem *)sender {
    if (_editor) return;
    BOOL failed = NO;
    for (NSMenuItem *item in _presets) {
        if (item.state || [self companionForURL:item.representedObject]) continue;
        if (![self addCompanion:item.representedObject]) failed = YES;
    }
    if (failed) NSBeep();
    _companionsItem.submenu = [self companionMenu];
    [self refresh];
}

- (void)justOnePet:(NSMenuItem *)sender {
    for (Companion *pet in [_companions copy]) [self removeCompanion:pet];
    _companionsItem.submenu = [self companionMenu];
    [self refresh];
}

- (void)toggleCompanion:(NSMenuItem *)sender {
    id selection = sender.representedObject;
    if (!selection || _editor) return;
    Companion *pet = [selection isKindOfClass:Companion.class] ? selection : [self companionForURL:selection];
    if (pet) [self removeCompanion:pet];
    else if (![self addCompanion:selection]) NSBeep();
    _companionsItem.submenu = [self companionMenu];
    [self refresh];
}

- (void)updateTools {
    BOOL focus = _focusTimer != nil, quiet = _quietTimer != nil, awake = _awake.active;
    _quietItem.title = quiet ? @"Show Friends" : @"Quiet for 1 Hour";
    _focusItem.title = focus ? [@"Focus until " stringByAppendingString:
        [NSDateFormatter localizedStringFromDate:_focusTimer.fireDate dateStyle:NSDateFormatterNoStyle
                                      timeStyle:NSDateFormatterShortStyle]] : @"Focus";
    _focusStop.hidden = !focus;
    _awakeStop.hidden = !awake;
    _awakeItem.title = awake ? @"Awake ☀︎" : @"Awake";
    _status.button.image = awake ? [NSImage imageWithSystemSymbolName:@"sun.max.fill" accessibilityDescription:@"Awake"] : menuIcon();
    _status.button.toolTip = [NSString stringWithFormat:@"Miso%@%@%@", focus ? [@" · " stringByAppendingString:_focusItem.title] : @"",
        quiet ? @" · Quiet" : @"", awake ? @" · Display and Mac awake" : @""];
}

- (void)addTools:(NSMenu *)menu {
    _deskTools = [MisoDeskTools new];
    _awake = [MisoAwake new];
    __weak Miso *owner = self;
    _awake.changed = ^{ [owner updateTools]; };
    _focusItem = [menu addItemWithTitle:@"Focus" action:nil keyEquivalent:@""];
    _focusItem.submenu = [NSMenu new];
    for (NSNumber *time in @[@25, @45]) {
        NSMenuItem *item = [self item:[NSString stringWithFormat:@"%@ minutes", time] action:@selector(focusFor:)];
        item.tag = time.integerValue;
        [_focusItem.submenu addItem:item];
    }
    _focusStop = [self item:@"Stop Focus" action:@selector(stopFocus:)];
    [_focusItem.submenu addItem:_focusStop];
    [menu addItem:[self item:@"Stash…" action:@selector(stash:)]];
    [menu addItem:[self item:@"Note…" action:@selector(note:)]];
    _awakeItem = [menu addItemWithTitle:@"Awake" action:nil keyEquivalent:@""];
    _awakeItem.submenu = [NSMenu new];
    NSArray *choices = @[@"Until turned off", @"1 hour", @"2 hours"];
    for (NSNumber *time in @[@1, @2, @0]) {
        NSMenuItem *item = [self item:choices[time.integerValue] action:@selector(awakeFor:)];
        item.tag = time.integerValue;
        [_awakeItem.submenu addItem:item];
    }
    _awakeStop = [self item:@"Turn Off Awake" action:@selector(stopAwake:)];
    [_awakeItem.submenu addItem:_awakeStop];
    _quietItem = [self item:@"" action:@selector(toggleQuiet:)];
    [menu addItem:_quietItem];
    [self updateTools];
}

- (void)stash:(id)sender { [_deskTools showStashAt:NSEvent.mouseLocation]; }
- (void)note:(id)sender { [_deskTools showNoteAt:NSEvent.mouseLocation]; }
- (void)stopAwake:(id)sender { [_awake stop]; }
- (void)keepAwake:(NSInteger)hours {
    if (![_awake startHours:hours]) {
        _awakeItem.title = @"Awake unavailable";
        _status.button.toolTip = @"Awake unavailable. Connect power if your battery is below 15%.";
    }
}
- (void)awakeFor:(NSMenuItem *)sender { [self keepAwake:sender.tag]; }

- (void)endFocus:(BOOL)completed {
    [_focusTimer invalidate];
    _focusTimer = nil;
    SpriteView *pet = _focusPet;
    _focusPet = nil;
    if ([self hasSprite:pet] && pet->motion.working) {
        if (_focusOwnsWork) pet_work(&pet->motion, false);
        if (completed) {
            // A silent visual cue. No notification and no attention request.
            pet->motion.touch.effect_row = 3;
            pet->motion.touch.remaining = PET_PAT_SECONDS;
            if (pet.canTakeBreak) pet_request_break(&pet->motion, pet.partnerMotion);
            else pet->motion.swat = true;
        }
    }
    _focusOwnsWork = NO;
    [self bindModes:_workItem.menu to:_sprite];
    [self updateTools];
    [self refresh];
}
- (void)stopFocus:(id)sender { [self endFocus:NO]; }
- (void)beginFocus:(NSInteger)minutes forSprite:(SpriteView *)pet {
    if (![self hasSprite:pet]) return;
    if (_focusTimer) [self endFocus:NO];
    if (_quietTimer) [self toggleQuiet:nil];
    _focusOwnsWork = !pet->motion.working;
    if (_focusOwnsWork) [self changeMode:WHEEL_WORK forSprite:pet];
    _focusPet = pet;
    __weak Miso *owner = self;
    _focusTimer = [NSTimer timerWithTimeInterval:60*minutes repeats:NO block:^(__unused NSTimer *timer) {
        [owner endFocus:YES];
    }];
    [NSRunLoop.mainRunLoop addTimer:_focusTimer forMode:NSRunLoopCommonModes];
    [self updateTools];
}
- (void)focusFor:(NSMenuItem *)sender { [self beginFocus:sender.tag forSprite:_sprite]; }

- (void)toggleQuiet:(id)sender {
    if (_quietTimer) {
        [_quietTimer invalidate];
        _quietTimer = nil;
        for (SpriteView *v in self.activeSprites) {
            v.quiet = NO;
            v.peek = 0;
            if (!v.busy) v->motion.rest = 0;
        }
        [self restorePets];
    } else {
        [_deskTools hide];
        [self cancelPresses];
        __weak Miso *owner = self;
        _quietTimer = [NSTimer scheduledTimerWithTimeInterval:3600 repeats:NO block:^(__unused NSTimer *timer) {
            [owner toggleQuiet:nil];
        }];
        [self refresh];
    }
    [self updateTools];
}

// Keep each pet's work, sleep and position intact. A quiet visit only
// changes its presentation. A click on any visible head restores the group.
- (void)quietTick:(NSPoint)mouse {
    NSRect area = workAreaAt(NSMakePoint(_sprite->motion.x, -_sprite->motion.y));
    CGFloat w = PET_WIDTH*_scale, h = PET_HEIGHT*_scale;
    CGFloat step = MIN(76*_scale, MAX(0, NSWidth(area)-w) / MAX(1, _companions.count));
    int i = 0;
    for (SpriteView *v in self.activeSprites) {
        BOOL opening = !v.quiet;
        v.quiet = YES;
        v.peek = 1;
        NSWindow *window = v.window;
        NSRect bounds = NSMakeRect(round(NSMaxX(area)-w-i*step), NSMinY(area), w, h);
        if (!NSEqualRects(bounds,window.frame)) [window setFrame:bounds display:NO];
        int col = (int)(pet_phase(NSProcessInfo.processInfo.systemUptime/3.2 + i*.37)*PET_COLS);
        [v showFrame:(PetFrame){.row=PET_IDLE, .left=true, .col=col}];
        if (opening) [self showSprite:v];
        window.ignoresMouseEvents = _ignoreClicks || ![v overPet:[window convertPointFromScreen:mouse]];
        ++i;
    }
}

- (void)openRaceURL:(NSURL *)url {
    [NSWorkspace.sharedWorkspace openURL:url];
}

- (void)performWheelAction:(int)action forSprite:(SpriteView *)sprite {
    if (![self hasSprite:sprite]) action = WheelClose;
    switch (action) {
        case WheelFocus:
            if (_focusTimer) [self endFocus:NO];
            else [self beginFocus:25 forSprite:sprite];
            break;
        case WheelStash: [self stash:nil]; break;
        case WheelNote: [self note:nil]; break;
        case WheelAwake:
            if (_awake.active) [_awake stop]; else [self keepAwake:2];
            break;
        case WheelQuiet: [self toggleQuiet:nil]; break;
        case WheelFriends:
            [[self companionMenu] popUpMenuPositioningItem:nil atLocation:NSEvent.mouseLocation inView:nil];
            break;
        case WheelRace:
            [self openRaceURL:[NSURL URLWithString:@"https://houfu72.com/miso-desktop-pet/Pocket/"]];
            break;
    }
    _wheel = nil;
    [self refresh];
}

- (void)openWheelFor:(SpriteView *)sprite {
    if (_wheel || _editor || NSApp.modalWindow || ![self hasSprite:sprite]) return;
    [_timer invalidate];
    _wheel = [[ActionWheel alloc] initAt:NSEvent.mouseLocation focus:_focusTimer != nil awake:_awake.active];
    if (!_wheel) { [self refresh]; return; }
    _updates.deferred = YES;
    for (SpriteView *pet in self.activeSprites) pet.window.ignoresMouseEvents = YES;
    __weak Miso *owner = self;
    [_wheel present:^(int action) { [owner performWheelAction:action forSprite:sprite]; }];
}


- (void)toggleClicks:(NSMenuItem *)sender {
    _ignoreClicks = !_ignoreClicks;
    if (_ignoreClicks) [self cancelPresses];
    _clicksItem.state = _ignoreClicks;
    [self refresh];
}

- (void)updateMovementItems {
    _peekItem.state = _cornerPeek;
    _followItem.state = !_cornerPeek;
    _pauseItem.hidden = _edgeItem.hidden = _cornerPeek;
    _fastItem.state = _fastMode;
    BOOL supported = _sprite.supportsFastMode;
    for (Companion *pet in _companions) supported |= pet.view.supportsFastMode;
    _fastItem.hidden = _cornerPeek || !supported;
}

- (void)toggleFastMode:(NSMenuItem *)sender {
    _fastMode = !_fastMode;
    [self updateMovementItems];
    [self refresh];
}

- (NSArray<SpriteView *> *)activeSprites {
    NSMutableArray *views = [NSMutableArray arrayWithObject:_sprite];
    for (Companion *pet in _companions) [views addObject:pet.view];
    return views;
}

// Corner Peek follows its screen, even when the pointer leaves it. Re-home
// windows if the display is disconnected or the Dock changes the work area.
- (void)applicationDidChangeScreenParameters:(NSNotification *)note {
    if (_quietTimer) { [self refresh]; return; }
    if (!_cornerPeek || !_panel) return;
    for (SpriteView *view in self.activeSprites) {
        Pet *p = &view->motion;
        if (!p->started) continue;
        NSRect area = workAreaAt(NSMakePoint(p->x, -p->y));
        p->wx = NSMinX(area); p->wy = -NSMaxY(area);
        p->width = NSWidth(area); p->height = NSHeight(area);
        p->berth = 0;
    }
    [self refresh];
}

- (void)changeMovement:(NSMenuItem *)sender {
    BOOL peek = sender.tag == 1;
    if (_quietTimer) [self toggleQuiet:nil];
    if (_cornerPeek == peek) return;
    _cornerPeek = peek;
    [NSUserDefaults.standardUserDefaults setBool:peek forKey:@"MisoCornerPeek"];
    _paused = NO;
    _pauseItem.title = @"Pause Chasing";
    [self updateMovementItems];
    for (SpriteView *view in self.activeSprites) {
        Pet *p = &view->motion;
        p->group_pointer = (PetPointer){0};
        p->together = 0;
        if (!view.busy) {
            p->rest = 0;
            p->touch.placed = false;
        }
        view.peek = 0;
    }
    [self refresh];
}

- (void)pause:(NSMenuItem *)sender {
    if (self.anyPetBusy) return;
    _paused = !_paused;
    _pauseItem.title = _paused ? @"Resume Chasing" : @"Pause Chasing";
    [self refresh];
}

- (void)changeMode:(int)action forSprite:(SpriteView *)sprite {
    if (![self hasSprite:sprite]) return;
    Pet *pet = &sprite->motion;
    if (_focusTimer && _focusPet == sprite &&
        (action == WHEEL_WORK || (action == WHEEL_SLEEP && sprite.canSleep))) {
        _focusOwnsWork = NO;
        [self endFocus:NO];
    }
    if (action == WHEEL_WORK) pet_work(pet, !pet->working);
    else if (action == WHEEL_SLEEP && sprite.canSleep) pet_sleep(pet, !pet->sleeping);
    else if (action == WHEEL_EXTRA && sprite.canTakeBreak) pet_request_break(pet, sprite.partnerMotion);
    else return;
    _paused = NO;
    _pauseItem.title = @"Pause Chasing";
    [self bindModes:_workItem.menu to:_sprite];
    [self refresh];
}

- (void)toggleSleep:(NSMenuItem *)sender {
    [self changeMode:WHEEL_SLEEP forSprite:sender.representedObject];
}

- (void)toggleWork:(NSMenuItem *)sender {
    [self changeMode:WHEEL_WORK forSprite:sender.representedObject];
}

- (void)takeBreak:(NSMenuItem *)sender {
    [self changeMode:WHEEL_EXTRA forSprite:sender.representedObject];
}

- (void)toggleEdge:(NSMenuItem *)sender {
    _edge = !_edge;
    _edgeItem.state = _edge;
}

- (void)changeSize:(NSMenuItem *)sender {
    _scale = sender.tag / 100.0;
    for (NSMenuItem *item in _sizes.itemArray) item.state = item.tag == sender.tag;
    [self refresh];
}

- (void)selectMain:(NSURL *)url {
    for (NSMenuItem *item in _presets) item.state = [item.representedObject isEqual:url];
    [self pairBreaks];
    [self bindModes:_workItem.menu to:_sprite];
    _companionsItem.submenu = [self companionMenu];
    [self refresh];
}

- (void)promote:(Companion *)pet {
    if (![_companions containsObject:pet]) return;
    NSURL *previous = nil, *selected = pet.url;
    for (NSMenuItem *item in _presets) if (item.state) previous = item.representedObject;
    NSPanel *oldPanel = _panel;
    _panel = pet.panel;
    _sprite = pet.view;
    pet.panel = oldPanel;
    pet.url = previous;
    [self selectMain:selected];
}

- (BOOL)loadSheet:(NSURL *)url {
    Companion *existing = [self companionForURL:url];
    if (existing) { [self promote:existing]; return YES; }
    if (!loadArt(_sprite, url)) return NO;
    if (_cornerPeek && !_sprite.busy) {
        _sprite->motion.rest = 0;
        _sprite.peek = 0;
    }
    [self selectMain:url];
    return YES;
}

- (void)usePet:(NSMenuItem *)sender {
    if (sender.state) return;
    id selection = sender.representedObject;
    if ([selection isKindOfClass:Companion.class]) [self promote:selection];
    else if (![self loadSheet:selection]) NSBeep();
}

- (BOOL)validateMenuItem:(NSMenuItem *)item {
    if (item.action == @selector(pause:)) return !_editor && !self.anyPetBusy;
    if (item.action == @selector(takeBreak:)) return !_editor && [item.representedObject canTakeBreak];
    if (item.action == @selector(toggleSleep:) || item.action == @selector(toggleWork:)) {
        SpriteView *sprite = item.representedObject;
        if (![self hasSprite:sprite]) return NO;
        if (item.action == @selector(toggleSleep:) && !sprite.canSleep) return NO;
        return !_editor || (item.action == @selector(toggleSleep:) ? sprite->motion.sleeping : sprite->motion.working);
    }
    return !_editor || item.action == @selector(makeCartoon:);
}

- (void)cancelPresses {
    pet_press_cancel(&_sprite->motion);
    for (Companion *pet in _companions) pet_press_cancel(&pet.view->motion);
}

- (void)hidePets {
    _updates.deferred = YES;
    [self cancelPresses];
    [_timer invalidate];
    [_panel orderOut:nil];
    for (Companion *pet in _companions) [pet.panel orderOut:nil];
}

- (void)restorePets {
    [self refresh];
    for (Companion *pet in _companions) if (!pet.view.hiddenForBreak) [self showSprite:pet.view];
    if (!_sprite.hiddenForBreak) [self showSprite:_sprite];
}

- (void)finishCartoon:(NSURL *)saved {
    if (saved) {
        [self reloadPresets:_status.menu];
        for (NSMenuItem *item in _presets) {
            if ([[item.representedObject path] compare:saved.path] == NSOrderedSame) {
                [self usePet:item];
                break;
            }
        }
    }
    _editor = nil;
    [self restorePets];
    if (NSApp.isActive) [NSApp deactivate];
}

- (void)makeCartoon:(NSMenuItem *)sender {
    if (!_editor) {
        NSURL *entry = [NSBundle.mainBundle URLForResource:@"index" withExtension:@"html" subdirectory:@"maker"];
        if (!entry) { NSBeep(); return; }
        [self hidePets];
        __weak Miso *owner = self;
        _editor = cartoonWindow(entry, ^(NSURL *saved) { [owner finishCartoon:saved]; });
    }
    if (@available(macOS 14.0, *)) [NSApp activate];
    else [NSApp activateIgnoringOtherApps:YES];
    [_editor makeKeyAndOrderFront:nil];
}

- (void)choosePictures:(NSMenuItem *)sender {
    NSOpenPanel *picker = NSOpenPanel.openPanel;
    picker.allowedContentTypes = @[UTTypePNG, UTTypeJPEG, UTTypeHEIC, UTTypeHEIF];
    picker.allowsMultipleSelection = YES;
    picker.message = @"Choose a photo, a Miso sprite sheet or up to 16 pictures in filename order for a walk cycle.";
    [self hidePets];
    if (@available(macOS 14.0, *)) [NSApp activate];
    else [NSApp activateIgnoringOtherApps:YES];
    NSModalResponse choice = [picker runModal];
    [self restorePets];
    if (choice != NSModalResponseOK) return;
    if (picker.URLs.count == 1 && [self loadSheet:picker.URLs.firstObject]) return;
    NSArray *urls = [picker.URLs sortedArrayUsingComparator:^NSComparisonResult(NSURL *a, NSURL *b) {
        return [a.lastPathComponent localizedStandardCompare:b.lastPathComponent];
    }];
    NSMutableArray *pictures = [NSMutableArray array];
    if (urls.count <= PET_COLS) {
        for (NSURL *url in urls) {
            NSImage *picture = readPicture(url);
            if (!picture) break;
            [pictures addObject:picture];
        }
    }
    if (!pictures.count || pictures.count != urls.count) {
        NSAlert *alert = [NSAlert new];
        alert.messageText = urls.count > PET_COLS ? @"Choose up to 16 pictures."
                                                  : @"Miso couldn’t read one of the pictures.";
        [alert runModal];
        return;
    }
    _sprite.pictures = pictures;
    _sprite.peekStrip = nil;
    _sprite.skateStrip = nil;
    _sprite.leapStrip = nil;
    _sprite.chibiStrip = nil;
    _sprite.startStrip = nil;
    _sprite.runStyle = RunNormal;
    _sprite.frames = nil;
    _sprite.needsDisplay = YES;
    [self selectMain:nil];
}

- (void)displayFrame:(PetFrame)frame {
    [_sprite showFrame:frame];
    BOOL showBreak = _sprite.canTakeBreak;
    if (_breakItem.hidden == showBreak) _breakItem.hidden = !showBreak;
}

- (void)step:(SpriteView *)sprite slot:(int)slot group:(const PetGroup *)group wiggle:(BOOL)wiggle
       mouse:(NSPoint)mouse work:(NSRect)work dt:(double)dt {
    Pet *pet = &sprite->motion;
    NSWindow *panel = sprite.window;
    BOOL hover = !_cornerPeek && !_ignoreClicks && [sprite hoveredAt:mouse];
    // Negate Y for the shared top-down coordinate system, including displays above the main one.
    PetFrame frame = pet_group_tick(group, slot, _groupTime, dt, mouse.x, -mouse.y,
        work.origin.x, -NSMaxY(work), work.size.width, work.size.height,
        _scale, _edge, _paused, sprite.pictures.count == 1, hover);
    // An ordinary pointer movement never wakes a tucked pet. A tap resets
    // just this pet's rest clock, and a hold keeps the target stationary.
    if (!_cornerPeek || sprite.busy || pet->scene) {
        sprite.peek = 0;
    } else if (pet->touch.state != PET_WAIT) {
        BOOL tuck = !pet->moving && !pet->touch.placed && pet->rest >= pet_peek_delay(slot);
        double step = pet_clamp(dt, 0, .08) / (tuck ? .62 : .28);
        sprite.peek = pet_clamp(sprite.peek + (tuck ? step : -step), 0, 1);
    }
    // Keep the idle blink when tucked or when the cursor is far away.
    BOOL tracking = sprite.frames.count >= PET_COLS * PET_TRACKING_ROWS && !sprite.pictures.count;
    if (_cornerPeek && (sprite.peek || hypot(mouse.x-pet->x, -mouse.y-pet->y) > 180*_scale))
        tracking = NO;
    BOOL freeze = _paused || group->pause_follow[slot];
    frame = pet_look(pet, frame, dt, mouse.x, -mouse.y, _scale, freeze, tracking);
    frame = pet_reaction_frame(pet, frame, (int)sprite.frames.count / PET_COLS);
    frame = [sprite movementPose:frame following:!_cornerPeek fast:_fastMode wiggle:wiggle
                         paused:freeze scale:_scale dt:dt];
    NSRect bounds = NSMakeRect(round(frame.x), round(-frame.y - PET_HEIGHT * _scale),
                               PET_WIDTH * _scale, PET_HEIGHT * _scale);
    if (!NSEqualRects(bounds, panel.frame)) [panel setFrame:bounds display:NO];
    if (slot == 0) [self displayFrame:frame];
    else [sprite showFrame:frame];
    BOOL ignore = _ignoreClicks || sprite.hiddenForBreak ||
        (pet->touch.state == PET_NONE && ![sprite overPet:[panel convertPointFromScreen:mouse]]);
    if (panel.ignoresMouseEvents != ignore) panel.ignoresMouseEvents = ignore;
}

- (BOOL)advanceGroupAt:(NSPoint)mouse work:(NSRect)work dt:(double)dt {
    if (!_paused) _groupTime += pet_clamp(dt, 0, .08);
    SpriteView *views[PET_LIMIT] = {_sprite};
    PetGroup group = {.count = 1, .pets = {&_sprite->motion}};
    for (Companion *companion in _companions) {
        SpriteView *view = companion.view;
        views[group.count] = view;
        group.pets[group.count++] = &view->motion;
    }
    BOOL first[PET_LIMIT], moving = NO;
    BOOL petHeld = NO, eligible = NO;
    unsigned parked = 0;
    if (_cornerPeek) group.corner_spacing = 96;
    for (int slot = 0; slot < group.count; ++slot) {
        Pet *p = group.pets[slot];
        if (!p->moving) parked |= 1u << slot;
        petHeld |= p->touch.state != PET_NONE || p->touch.dropped;
        eligible |= views[slot].supportsFastMode && !views[slot].busy && !p->touch.remaining;
        if (_cornerPeek && !views[slot].supportsBreaks) group.corner_spacing = 152;
        group.skip_aim[slot] = _ignoreClicks || views[slot].hiddenForBreak;
        group.partners[slot] = views[slot].partnerMotion;
    }
    BOOL wiggle = pointerWiggle(&_wiggleTracker, mouse, work, dt,
                              _fastMode && !_cornerPeek && !_paused && !_mouseButtonDown && !petHeld && eligible, parked);
    // Resolve every bounce before anyone picks a place in the formation.
    BOOL rush[PET_LIMIT];
    for (int slot = 0; slot < group.count; ++slot) {
        first[slot] = !group.pets[slot]->started;
        rush[slot] = [views[slot] prepareFollow:&group.target[slot] tracker:&_wiggleTracker
                    slot:slot wiggle:wiggle following:!_cornerPeek fast:_fastMode scale:_scale edge:_edge];
        // A selection in another app cannot steer a trick or start a chase.
        // Finish an existing trick on its own display, then pause as usual.
        if (_mouseButtonDown && !petHeld && !_cornerPeek &&
            views[slot].supportsFastMode && !views[slot].busy && !group.pets[slot]->scene) {
            if (views[slot].performingTrick) group.target[slot].finish = true;
            else group.pause_follow[slot] = true;
        }
    }
    for (int slot = 0; slot < group.count; ++slot) {
        [self step:views[slot] slot:slot group:&group wiggle:rush[slot] mouse:mouse work:work dt:dt];
    }
    // Check visibility only after both members of a pair have this tick's pose.
    for (int slot = 0; slot < group.count; ++slot) {
        SpriteView *view = views[slot];
        BOOL hide = view->motion.scene < 0;
        if ((first[slot] && slot != 0) || hide != view.hiddenForBreak) {
            view.hiddenForBreak = hide;
            if (hide) {
                view.window.ignoresMouseEvents = YES;
                [view.window orderOut:nil];
            } else [self showSprite:view];
        }
        moving |= !hide && (view->motion.moving || view.performingTrick ||
                            (view.peek > 0 && view.peek < 1));
    }
    return moving;
}

- (void)tick:(NSTimer *)timer {
    NSPoint mouse = NSEvent.mouseLocation;
    double now = NSProcessInfo.processInfo.systemUptime, dt = now - _lastTick;
    _lastTick = now;
    if (_quietTimer) {
        [self quietTick:mouse];
        _timer = [NSTimer scheduledTimerWithTimeInterval:1.0/24 target:self selector:@selector(tick:) userInfo:nil repeats:NO];
        return;
    }
    // A stationary hold generates no mouse-dragged events. Poll it on
    // the animation clock, including when chasing is paused.
    SpriteView *pressed = _sprite->motion.touch.state == PET_NONE ? nil : _sprite;
    BOOL reacting = _sprite->motion.touch.remaining > 0;
    for (Companion *pet in _companions) {
        SpriteView *view = pet.view;
        if (view->motion.touch.state != PET_NONE) pressed = view;
        reacting |= view->motion.touch.remaining > 0;
    }
    // A drag in another app (such as selecting text) is not a wiggle.
    NSUInteger buttons = NSEvent.pressedMouseButtons;
    _mouseButtonDown = buttons != 0;
    if (pressed) {
        [pressed checkHoldAt:mouse time:now down:(buttons & 1) != 0];
        if (_wheel) return;
    }
    BOOL moving = [self advanceGroupAt:mouse work:workAreaAt(mouse) dt:dt];
    if (!_paused || !_ignoreClicks || reacting) {
        double interval = tickInterval(pressed || (!_paused && moving), &_wiggleTracker);
        _timer = [NSTimer scheduledTimerWithTimeInterval:interval target:self
                                selector:@selector(tick:) userInfo:nil repeats:NO];
    }
}

- (void)applicationDidFinishLaunching:(NSNotification *)note {
    _scale = 1;
    NSUserDefaults *defaults = NSUserDefaults.standardUserDefaults;
    [defaults registerDefaults:@{@"MisoCornerPeek": @YES}];
    _cornerPeek = [defaults boolForKey:@"MisoCornerPeek"];
    _sprite = [[SpriteView alloc] initWithFrame:NSMakeRect(0, 0, PET_WIDTH, PET_HEIGHT)];
    _sprite.actions = self;
    _sprite.bed = [[NSImage alloc] initWithContentsOfURL:[NSBundle.mainBundle URLForResource:@"bed" withExtension:@"png"]];
    _sprite.workStrip = readSprites([NSBundle.mainBundle URLForResource:@"work" withExtension:@"png"], 1);
    _sprite.effects = readSprites([NSBundle.mainBundle URLForResource:@"affection" withExtension:@"png"], PET_EFFECT_ROWS);
    [self makeMenu];
    // Launch arguments override saved menu titles on this Mac. Resolve
    // both choices against installed presets only.
    NSString *requested = [defaults stringForKey:@"MisoPet"];
    NSString *companion = [defaults stringForKey:@"MisoCompanion"];
    NSMenuItem *active = _presets.firstObject;
    for (NSMenuItem *item in _presets) {
        if ([item.title isEqualToString:requested]) active = item;
    }
    if (!loadArt(_sprite, active.representedObject) && active != _presets.firstObject) {
        active = _presets.firstObject;
        loadArt(_sprite, active.representedObject);
    }
    active.state = NSControlStateValueOn;
    [self bindModes:_workItem.menu to:_sprite];
    if (!_sprite.frames) {
        NSLog(@"Miso could not load its bundled sprite sheet.");
        [NSApp terminate:nil];
        return;
    }
    for (NSMenuItem *item in _presets) {
        if ([item.title isEqualToString:companion]) {
            [self addCompanion:item.representedObject];
            break;
        }
    }
    _companionsItem.submenu = [self companionMenu];
    _panel = petPanel(_sprite);
    [self updateMovementItems];
    _lastTick = NSProcessInfo.processInfo.systemUptime;
    [self tick:nil];
    // Establish the pointer display and initial position before picking a corner.
    NSDictionary *args = [defaults volatileDomainForName:NSArgumentDomain];
    if ([args[@"MisoWorking"] boolValue]) [self toggleWork:_workItem];
    if ([args[@"MisoCompanionWorking"] boolValue] && _companions.count)
        [self changeMode:WHEEL_WORK forSprite:_companions.firstObject.view];
    [_panel orderFrontRegardless];
    [_updates start];
}

- (void)applicationWillTerminate:(NSNotification *)note {
    [_focusTimer invalidate];
    [_quietTimer invalidate];
    [_deskTools close];
    [_awake stop];
    [_updates stop];
    [_wheel dismiss:-1];
    [_timer invalidate];
    for (Companion *pet in _companions) [pet.panel close];
    [_companions removeAllObjects];
    [_panel close];
}
@end

int main(void) {
    @autoreleasepool {
        NSApplication *app = NSApplication.sharedApplication;
        Miso *delegate __attribute__((objc_precise_lifetime)) = [Miso new];
        app.delegate = delegate;
        [app run];
    }
    return 0;
}
