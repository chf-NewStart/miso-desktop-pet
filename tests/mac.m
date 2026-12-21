// Offline checks. No permission to read the user's screenshots is needed.
#define main miso_main
#import "../mac/Miso.m"
#undef main
#include <assert.h>
#import "desktools.h"
#import "awake.h"

static void checkHitTesting(SpriteView *view, NSString *name) {
    NSString *path = [name stringByAppendingString:@".png"];
    view.frames = readFrames([NSURL fileURLWithPath:path]);
    assert(view.frames.count == PET_ROWS * PET_COLS || view.frames.count == PET_TRACKING_ROWS * PET_COLS ||
           view.frames.count == PET_WORK_ROWS * PET_COLS || view.frames.count == PET_SOCIAL_ROWS * PET_COLS);
    int rows = (int)view.frames.count / PET_COLS;
    for (int row = 0; row < rows; ++row) {
        for (int col = 0; col < PET_COLS; ++col) {
            for (int left = 0; left < 2; ++left) {
                [view showFrame:(PetFrame){.row=row, .col=col, .left=left}];
                assert(![view overPet:NSMakePoint(2, 122)]);
                assert([view overPet:NSMakePoint(80, 45)]);
            }
        }
    }
    [view showFrame:(PetFrame){0}];
    CGFloat x = [name isEqual:@"bear"] ? 96 : 140;
    assert([view overPet:NSMakePoint(x, 68)]);
    [view showFrame:(PetFrame){.left=true}];
    assert([view overPet:NSMakePoint(PET_WIDTH-x, 68)]);
    if ([name isEqual:@"bear"]) assert(![view overPet:NSMakePoint(140, 68)]);
}

// Exercise menu actions without creating an overlay, scheduling ticks or
// enumerating private pets. Tests supply their own frames and work clock.
@interface OfflineMiso : Miso
@property NSUInteger wheelCount;
@property(weak) SpriteView *wheelTarget;
@property(weak) SpriteView *menuTarget;
@property(copy) NSURL *raceURL;
@end
@implementation OfflineMiso
- (void)refresh {}
- (void)openWheelFor:(SpriteView *)sprite { self.wheelCount++; self.wheelTarget = sprite; }
- (void)showControlsFor:(SpriteView *)sprite { self.menuTarget = sprite; }
- (void)showSprite:(SpriteView *)sprite {}
- (void)openRaceURL:(NSURL *)url { self.raceURL = url; }
@end

// Parse synthetic releases without starting a session or writing preferences.
static NSString *mockUpdate(NSDictionary *release) {
    BOOL checked;
    NSData *data = [NSJSONSerialization dataWithJSONObject:release options:0 error:nil];
    NSString *tag = misoMacUpdate(data, @"1.4.1", &checked);
    assert(checked);
    return tag;
}

static void checkUpdates(void) {
    NSDictionary *info = [NSDictionary dictionaryWithContentsOfURL:[NSURL fileURLWithPath:@"mac/Info.plist"] error:nil];
    assert([info[@"CFBundleShortVersionString"] isEqual:@"1.4.1"] && [info[@"CFBundleVersion"] isEqual:@"15"]);
    NSMutableDictionary *asset = [@{@"name": @"Miso-Mac.zip", @"state": @"uploaded"} mutableCopy];
    NSMutableDictionary *release = [@{@"tag_name": @"v1.10.0", @"draft": @NO, @"prerelease": @NO,
        @"html_url": @"https://example.invalid/", @"assets": @[NSNull.null, asset]} mutableCopy];
    NSString *tag = mockUpdate(release);
    assert([tag isEqual:@"v1.10.0"]);
    assert([misoReleaseURL(tag).absoluteString isEqual:@"https://github.com/chf-NewStart/miso-desktop-pet/releases/tag/v1.10.0"]);
    for (NSString *key in @[@"prerelease", @"draft"]) {
        release[key] = @YES;
        assert(!mockUpdate(release));
        release[key] = @NO;
    }
    for (NSString *name in @[@"Miso-Linux.zip", @"miso-mac.zip", @"Miso-Mac.zip.exe"]) {
        asset[@"name"] = name;
        assert(!mockUpdate(release));
    }
    asset[@"name"] = @"Miso-Mac.zip";
    asset[@"state"] = @"starter";
    assert(!mockUpdate(release));
    asset[@"state"] = @"uploaded";
    for (NSString *version in @[@"v1.4.1", @"v1.3.0", @"v1.2.0", @"v1.1.99", @"v0.99.99", @"v2.1.0-rc", @"v2.0", @"2.0.0",
                                @"v2.00.0", @"v2.0.0/next", @"v2.0.0?x", @"v2.0.0\n"]) {
        release[@"tag_name"] = version;
        assert(!mockUpdate(release));
    }
    BOOL checked = YES;
    assert(!misoMacUpdate([@"{}" dataUsingEncoding:NSUTF8StringEncoding], @"1.2.0", &checked) && !checked);
    NSDate *now = NSDate.date;
    assert(!misoCheckDelay(nil, now) && !misoCheckDelay([now dateByAddingTimeInterval:-MisoDay], now));
    assert(misoCheckDelay([now dateByAddingTimeInterval:-3600], now) == MisoDay - 3600);
}

static void checkBundlePresets(NSURL *folder) {
    NSFileManager *fm = NSFileManager.defaultManager;
    NSURL *extras = [folder URLByAppendingPathComponent:@"pets" isDirectory:YES];
    NSURL *local = [folder URLByAppendingPathComponent:@"local" isDirectory:YES];
    assert([fm createDirectoryAtURL:extras withIntermediateDirectories:YES attributes:nil error:nil]);
    NSURL *cat = [NSURL fileURLWithPath:@"miso.png"];
    for (NSString *name in @[@"One", @"Two", @"Three", @"Four"]) {
        NSURL *file = [extras URLByAppendingPathComponent:[name stringByAppendingString:@".png"]];
        assert([fm copyItemAtURL:cat toURL:file error:nil]);
    }
    OfflineMiso *app = [OfflineMiso new];
    [app setValue:[SpriteView new] forKey:@"sprite"];
    NSMenu *menu = [NSMenu new];
    [app reloadPresets:menu resources:folder local:local];
    assert(menu.numberOfItems == 6);
    for (NSString *name in @[@"Miso the Cat", @"Maple the Bear", @"One", @"Two", @"Three", @"Four"])
        assert([menu itemWithTitle:name]);
    [app usePet:[menu itemWithTitle:@"Two"]];
    assert([menu itemWithTitle:@"Two"].state);
    assert([fm createDirectoryAtURL:local withIntermediateDirectories:NO attributes:nil error:nil]);
    NSURL *saved = [local URLByAppendingPathComponent:@"one.png"];
    assert([fm copyItemAtURL:cat toURL:saved error:nil]);
    [app reloadPresets:menu resources:folder local:local];
    NSURL *selected = [menu itemWithTitle:@"one"].representedObject;
    assert(menu.numberOfItems == 6 && [selected.URLByResolvingSymlinksInPath isEqual:saved.URLByResolvingSymlinksInPath]);
    assert([fm removeItemAtURL:folder error:nil]);
}

// Exercise the normal hover and pixel hit tests without ordering a window
// onto the desktop. All pointer positions and clicks stay inside this test.
@interface ClickPanel : NSPanel
@property BOOL simulateVisible;
@end
@implementation ClickPanel
- (BOOL)isVisible { return _simulateVisible || [super isVisible]; }
@end

static NSEvent *petMouse(NSPanel *panel, NSEventType type, NSPoint screen, double time, NSInteger clicks) {
    return [NSEvent mouseEventWithType:type location:[panel convertPointFromScreen:screen]
        modifierFlags:0 timestamp:time windowNumber:panel.windowNumber context:nil eventNumber:1
        clickCount:clicks pressure:type == NSEventTypeLeftMouseUp ? 0 : 1];
}

static OfflineMiso *clickPair(NSArray *cat, NSArray *bear, NSArray *effects, CGFloat scale,
                              SpriteView *__strong *pets, ClickPanel *__strong *panels) {
    OfflineMiso *app = [OfflineMiso new];
    for (int i = 0; i < 2; ++i) {
        NSRect rect = NSMakeRect(0, 0, PET_WIDTH, PET_HEIGHT);
        pets[i] = [[SpriteView alloc] initWithFrame:rect];
        pets[i].frames = i ? bear : cat;
        pets[i].effects = effects;
        pets[i].actions = app;
        panels[i] = [[ClickPanel alloc] initWithContentRect:rect styleMask:NSWindowStyleMaskBorderless
            backing:NSBackingStoreBuffered defer:NO];
        panels[i].contentView = pets[i];
        panels[i].simulateVisible = YES;
    }
    Companion *buddy = [Companion new];
    buddy.panel = panels[1];
    [app setValue:panels[0] forKey:@"panel"];
    [app setValue:pets[0] forKey:@"sprite"];
    [app setValue:[NSMutableArray arrayWithObject:buddy] forKey:@"companions"];
    [app setValue:@(scale) forKey:@"scale"];
    return app;
}

// Use three vertical strokes so the horizontal trip to the caller is
// distinct from the actual wiggle. Include every turn as a real sample.
static void wiggleAt(OfflineMiso *app, NSPoint center, NSRect work) {
    for (int i = 0; i < 4; ++i)
        [app advanceGroupAt:NSMakePoint(center.x, center.y + (i%2 ? 32 : -32)) work:work dt:.03];
}

static void checkNearGroupCall(NSArray *cat, NSArray *bear, BOOL edge, BOOL betweenRows) {
    SpriteView *pets[5];
    ClickPanel *panels[5];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"ignoreClicks"];
    [app setValue:@(edge) forKey:@"edge"];
    for (int i = 2; i < 5; ++i) {
        Companion *buddy = [Companion new];
        pets[i] = [[SpriteView alloc] initWithFrame:pets[0].frame];
        pets[i].frames = cat;
        panels[i] = [[ClickPanel alloc] initWithContentRect:pets[0].frame styleMask:NSWindowStyleMaskBorderless
            backing:NSBackingStoreBuffered defer:NO];
        panels[i].contentView = pets[i];
        buddy.panel = panels[i];
        [[app valueForKey:@"companions"] addObject:buddy];
    }
    for (int i = 0; i < 5; ++i) pets[i].runStyle = RunMotorbike;
    pets[0].startStrip = [cat subarrayWithRange:NSMakeRange(0, PET_COLS)];
    pets[1].runStyle = RunSwimming;
    pets[2].runStyle = RunBoxing;
    NSRect work = NSMakeRect(0,0,1440,900);
    [app advanceGroupAt:NSMakePoint(720,450) work:work dt:.02];
    if (edge) assert(pets[0]->motion.x == 404 && pets[4]->motion.x == 1036);
    // Also exercise an anchor that comes last in tick order on the second row.
    SpriteView *near = pets[edge ? 0 : 4];
    NSPoint to = NSMakePoint(near->motion.x, -near->motion.y);
    if (betweenRows) {
        to.x = (to.x + pets[2]->motion.x)/2;
        to.y = (to.y - pets[2]->motion.y)/2;
    }
    wiggleAt(app, to, work);
    assert(near.bouncing);
    if (betweenRows) assert(pets[2].bouncing);
    double x = near->motion.x, y = near->motion.y;
    if (betweenRows) [app setValue:@YES forKey:@"mouseButtonDown"];
    for (int i = 0; i < 100; ++i)
        [app advanceGroupAt:NSMakePoint(to.x,to.y+32) work:work dt:.03];
    assert(near->motion.x == x && near->motion.y == y && !near.bouncing);
    for (int i = 0; i < 5; ++i) {
        assert(!pets[i]->motion.moving);
        for (int j = 0; j < i; ++j)
            assert(hypot(pets[i]->motion.x - pets[j]->motion.x, pets[i]->motion.y - pets[j]->motion.y) >= 110);
        panels[i].simulateVisible = NO;
    }
    if (edge) {
        // The bike must continue to the original destination even after
        // its short ignition strip finishes during a held click.
        wiggleAt(app, NSMakePoint(1200,450), work);
        assert(pets[0].startingBike && pets[1].swimming && pets[2].boxing);
        [app setValue:@YES forKey:@"mouseButtonDown"];
        for (int i = 0; i < 125; ++i)
            [app advanceGroupAt:NSMakePoint(180,450) work:work dt:.02];
        for (int i = 0; i < 5; ++i) {
            assert(!pets[i].performingTrick && !pets[i]->motion.moving);
            assert(fabs(pets[i]->motion.x - (728 + 158*i)) <= 1);
        }
    }
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

static void checkLandingWhileSelecting(NSArray *cat, NSArray *bear) {
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"ignoreClicks"];
    NSArray *strip = [bear subarrayWithRange:NSMakeRange(0, 3 * PET_COLS)];
    pets[0].leapStrip = strip;
    pets[1].skateStrip = strip;
    NSRect work = NSMakeRect(0,0,1440,900), other = NSMakeRect(-1440,0,1440,900);
    [app advanceGroupAt:NSMakePoint(300,450) work:work dt:.02];
    NSPoint to = NSMakePoint(840,450);
    wiggleAt(app, to, work);
    for (int i = 0; i < 36; ++i) [app advanceGroupAt:to work:work dt:.02];
    assert(pets[0].leaping && pets[1].skating);
    [app setValue:@YES forKey:@"mouseButtonDown"];
    // Alternate strokes on another screen. Neither the leap nor the skate
    // can freeze, change displays, or chase the dragged pointer.
    for (int i = 0; i < 150; ++i)
        [app advanceGroupAt:NSMakePoint(i%2 ? -650 : -900,240) work:other dt:.02];
    for (int i = 0; i < 2; ++i) {
        assert(!pets[i].performingTrick && !pets[i]->motion.moving);
        assert(fabs(NSMidX(panels[i].frame) - (to.x + (i ? 79 : -79))) <= 1);
        assert(fabs(NSMidY(panels[i].frame) - (to.y - 26)) <= 1);
        panels[i].simulateVisible = NO;
    }
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

static void checkSelecting(NSArray *cat, NSArray *bear) {
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"ignoreClicks"];
    SpriteView *skater = pets[0], *rider = pets[1];
    skater.skateStrip = [bear subarrayWithRange:NSMakeRange(0, 3 * PET_COLS)];
    rider.runStyle = RunMotorbike;
    NSRect work = NSMakeRect(0,0,1800,900);
    [app advanceGroupAt:NSMakePoint(350,450) work:work dt:.04];
    for (int i=0; i<12; ++i) [app advanceGroupAt:NSMakePoint(1300,450) work:work dt:.04];
    assert(skater->motion.moving && rider->motion.moving);
    NSRect a = panels[0].frame, b = panels[1].frame;
    [app setValue:@YES forKey:@"mouseButtonDown"];
    for (int i=0; i<10; ++i) {
        [app advanceGroupAt:NSMakePoint(i%2 ? 900 : 1300,450) work:work dt:.03];
        assert(NSEqualRects(panels[0].frame,a) && NSEqualRects(panels[1].frame,b));
    }
    [app setValue:@NO forKey:@"mouseButtonDown"];
    [app advanceGroupAt:NSMakePoint(1300,450) work:work dt:.03];
    assert(!skater.skating && !rider.startingBike && NSMidX(panels[0].frame) > NSMidX(a));
    assert(rider->motion.speed <= 195 && skater->motion.speed <= 195);

    // A direct pet drag still moves that pet. The app consumes its drop
    // sample and does not count the drag path as a wiggle.
    [app setValue:@YES forKey:@"mouseButtonDown"];
    pet_press_begin(&skater->motion, 1, skater->motion.x, skater->motion.y);
    assert(pet_press_update(&skater->motion, 1.1, 700, -320, false) == PET_DRAG);
    pet_drag_to(&skater->motion, 700, -320, 0, -900, 1800, 900, 1);
    [app advanceGroupAt:NSMakePoint(700,320) work:work dt:.04];
    assert(NSMidX(panels[0].frame) == 700 && NSMidY(panels[0].frame) == 320);
    assert(pet_press_update(&skater->motion, 1.2, 700, -320, true) == PET_DROP);
    [app setValue:@NO forKey:@"mouseButtonDown"];
    [app advanceGroupAt:NSMakePoint(700,320) work:work dt:.04];
    assert(!skater.skating && !rider.startingBike);

    // A desk trip and a regular pet remain independent of the hold.
    [app changeMode:WHEEL_WORK forSprite:rider];
    [app setValue:@YES forKey:@"mouseButtonDown"];
    a = panels[0].frame;
    for (int i=0; i<100; ++i) [app advanceGroupAt:NSMakePoint(1400,450) work:work dt:.04];
    assert(rider->motion.working && rider->motion.rest > 1 && NSEqualRects(a,panels[0].frame));
    skater.skateStrip = nil;
    for (int i=0; i<10; ++i) [app advanceGroupAt:NSMakePoint(1500,450) work:work dt:.04];
    assert(NSMidX(panels[0].frame) > NSMidX(a));
    for (int i = 0; i < 2; ++i) panels[i].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

static void checkWiggleSampling(NSRect work) {
    // Start from idle at different offsets from the 24 Hz clock. The
    // pointer alone must sustain 60 Hz through both turns, even near a pet.
    for (int phase = 0; phase < 24; ++phase) {
        for (int ms = 240; ms <= 400; ms += 80) {
            WiggleTracker s = {0};
            int hits = 0;
            double t = -.5 - phase/(24.0*24);
            while (t < .75) {
                double dt = tickInterval(NO, &s);
                t += dt;
                double u = pet_clamp(t*1000/ms, 0, 1);
                double x = 300 - 30*cos(3*M_PI*u);
                hits += pointerWiggle(&s, NSMakePoint(x, 200), work, dt, YES, 0);
                if (u > .1 && u < .9) assert(tickInterval(NO, &s) == 1.0/60);
            }
            assert(hits == 1 && tickInterval(NO, &s) == 1.0/24);
        }
    }

    // A wide, sustained shake has a single center. Sampling midway down
    // either stroke must not shorten the radius and release the lock.
    WiggleTracker s = {0};
    int calls = 0;
    for (int i = 0; i < 240; ++i)
        calls += pointerWiggle(&s, NSMakePoint(320 + 120*cos(i*M_PI/6), 200), work, 1.0/60, YES, 0);
    assert(calls == 1 && s.locked && s.targeting);
    assert(fabs(s.center.x - 320) < .01 && fabs(s.radius - 168) < .01);

    s = (WiggleTracker){0};
    for (int i = 0; i < 4; ++i)
        assert(pointerWiggle(&s, NSMakePoint(200 + i%2*60, 200), work, .1, YES, 0) == (i == 3));
    // Keep working for 2.5 seconds without stopping. Leaving the initial
    // call radius must let the next three strokes through.
    for (int i = 1; i <= 100; ++i)
        assert(!pointerWiggle(&s, NSMakePoint(260+i*10, 200), work, .025, YES, 0));
    assert(!s.locked && !s.targeting);
    for (int i = 1; i <= 3; ++i)
        assert(pointerWiggle(&s, NSMakePoint(1260, 200+i%2*60), work, .1, YES, 0) == (i == 3));

    // Finish an early attempt at 1.65 s, rest for only 120 ms, then
    // complete three fresh strokes at 2.07 s.
    for (int i = 0; i < 45; ++i)
        assert(!pointerWiggle(&s, NSMakePoint(1260, 260), work, .03, YES, 0));
    for (int i = 1; i <= 3; ++i)
        assert(!pointerWiggle(&s, NSMakePoint(1260, 260-i%2*60), work, .1, YES, 0));
    assert(!s.locked);
    assert(!pointerWiggle(&s, NSMakePoint(1260, 200), work, .12, YES, 0));
    for (int i = 1; i <= 3; ++i)
        assert(pointerWiggle(&s, NSMakePoint(1260, 200+i%2*60), work, .1, YES, 0) == (i == 3));
}

static void checkWiggles(NSArray *cat, NSArray *bear) {
    NSRect work = NSMakeRect(0, 0, 5000, 900);
    checkWiggleSampling(work);
    WiggleTracker f = {0};
    // One sweep, one reversal, short strokes and slow strokes cannot call.
    for (int i = 0; i < 70; ++i)
        assert(!pointerWiggle(&f, NSMakePoint(200 + 20*abs(i-35), 200), work, .016, YES, 0));
    for (int i = 0; i < 50; ++i)
        assert(!pointerWiggle(&f, NSMakePoint(900 + (i%2)*54, 200), work, .03, YES, 0));
    f = (WiggleTracker){0};
    for (int i = 0; i < 20; ++i)
        assert(!pointerWiggle(&f, NSMakePoint(900 + (i%2)*100, 200), work, .151, YES, 0));
    // Even a wide 90° turn fails the reversal test.
    NSPoint corners[] = {{0,0}, {100,0}, {40,120}, {140,120}};
    f = (WiggleTracker){0};
    for (int i = 0; i < 4; ++i)
        assert(!pointerWiggle(&f, corners[i], work, .04, YES, 0));
    // Pauses, drags and display changes throw away a partial wiggle.
    for (int stop = 0; stop < 3; ++stop) {
        f = (WiggleTracker){0};
        for (int i = 0; i < 4; ++i)
            assert(!pointerWiggle(&f, NSMakePoint(100 + (i%2)*80, 10),
                stop == 1 && i == 2 ? NSZeroRect : work, stop == 2 && i == 2 ? .5 : .03,
                stop != 0 || i != 2, 0));
    }
    // A diagonal exactly 55 points long, with exactly 450 ms between
    // the start and end of the three legs, must register once.
    f = (WiggleTracker){0};
    for (int i = 0; i < 4; ++i) {
        BOOL fired = pointerWiggle(&f, NSMakePoint(200 + (i%2)*33, 200 + (i%2)*44), work, .15, YES, 0);
        assert(fired == (i == 3));
    }
    assert(NSEqualPoints(f.center, NSMakePoint(216.5, 222)));
    for (int i = 0; i < 100; ++i)
        assert(!pointerWiggle(&f, NSMakePoint(200 + (i%2)*80, 200), work, .03, YES, 0));
    for (int i = 0; i < 6; ++i)
        assert(!pointerWiggle(&f, NSMakePoint(280, 200), work, .04, YES, 0));
    for (int i = 1; i <= 3; ++i)
        assert(pointerWiggle(&f, NSMakePoint(280 - (i%2)*80, 200), work, .04, YES, 0) == (i == 3));
    // Stop and try again too early. The cooldown applies even after quiet.
    for (int i = 0; i < 10; ++i)
        assert(!pointerWiggle(&f, NSMakePoint(200,200), work, .03, YES, 0));
    for (int i = 0; i < 4; ++i)
        assert(!pointerWiggle(&f, NSMakePoint(200 + (i%2)*70,200), work, .03, YES, 0));

    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"ignoreClicks"];
    SpriteView *skater = pets[0], *rider = pets[1];
    skater.skateStrip = [bear subarrayWithRange:NSMakeRange(0, 3 * PET_COLS)];
    rider.runStyle = RunMotorbike;
    rider.startStrip = [cat subarrayWithRange:NSMakeRange(0, PET_COLS)];
    [app advanceGroupAt:NSMakePoint(200, 450) work:work dt:.04];
    [app pause:nil];
    [app advanceGroupAt:NSMakePoint(900, 450) work:work dt:.04];
    [app pause:nil];
    [app advanceGroupAt:NSMakePoint(1250, 450) work:work dt:.04];
    assert(!skater.skating && !rider.startingBike);
    pet_press_begin(&rider->motion, 1, 1250, -450);
    [app advanceGroupAt:NSMakePoint(600, 450) work:work dt:.04];
    pet_press_cancel(&rider->motion);
    [app advanceGroupAt:NSMakePoint(250, 450) work:work dt:.04];
    assert(!skater.skating && !rider.startingBike);
    [app setValue:@YES forKey:@"mouseButtonDown"];
    [app advanceGroupAt:NSMakePoint(1150, 450) work:work dt:.04];
    [app setValue:@NO forKey:@"mouseButtonDown"];
    [app advanceGroupAt:NSMakePoint(250, 450) work:work dt:.04];
    assert(!skater.skating && !rider.startingBike);
    // A long slow sweep must stay a walk, even when the pets are catching up.
    for (int i = 0; i <= 100; ++i) {
        [app advanceGroupAt:NSMakePoint(250 + i*12, 450) work:work dt:.04];
        assert(!skater.skating && !rider.startingBike);
        for (SpriteView *pet in @[skater, rider]) if (pet->motion.moving)
            assert([pet.frames indexOfObjectIdenticalTo:pet.currentImage] / PET_COLS == PET_WALK);
    }
    // A moving bike accelerates directly. Repeated strokes do not drag
    // either pet back and forth or interrupt its current animation.
    assert(rider->motion.moving && rider->motion.speed <= 195);
    wiggleAt(app, NSMakePoint(2300,450), work);
    assert(skater.skating && !rider.startingBike);
    double previous = rider->motion.x;
    for (int i = 0; i < 80; ++i) {
        [app advanceGroupAt:NSMakePoint(2300 + (i%2 ? 38 : -38), 450) work:work dt:.04];
        assert(rider->motion.x >= previous && !rider.startingBike);
        if (i == 10) assert(rider->motion.speed == 570);
        previous = rider->motion.x;
    }
    assert(!skater.skating && !rider->motion.moving && !skater->motion.moving);
    for (int i = 0; i < 10; ++i) [app advanceGroupAt:NSMakePoint(2300,450) work:work dt:.04];
    // A parked bike starts its engine, then catches up over ten frames.
    wiggleAt(app, NSMakePoint(3300,450), work);
    NSRect start = panels[1].frame;
    for (int i = 0; i <= PET_COLS; ++i) {
        if (i) [app advanceGroupAt:NSMakePoint(3300, 450) work:work dt:.03];
        assert(skater.skating);
        if (i < PET_COLS) assert(rider.currentImage == rider.startStrip[i]);
        if (i < 6) assert(NSEqualRects(start, panels[1].frame));
        if (i == 11) assert(NSMidX(panels[1].frame) > NSMidX(start) && NSMidX(panels[1].frame) < rider->motion.x);
    }
    assert(!rider.startingBike && NSMidX(panels[1].frame) == round(rider->motion.x));
    for (int i = 0; i < 80; ++i) [app advanceGroupAt:NSMakePoint(3300,450) work:work dt:.04];
    // Near the midpoint both pets bounce, even though the last stroke
    // itself ends further away. Their horizontal positions stay fixed.
    wiggleAt(app, NSMakePoint(3300,450), work);
    NSRect origin = panels[0].frame;
    assert(skater.bouncing && rider.bouncing && !skater.skating && !rider.startingBike);
    for (int i = 0; i < 15; ++i) {
        [app advanceGroupAt:NSMakePoint(3300,482) work:work dt:.03];
        assert(NSMidX(panels[0].frame) == NSMidX(origin));
        if (i == 4) assert(NSMidY(panels[0].frame) == round(-skater->motion.y) + 10);
    }
    assert(!skater.bouncing && !rider.bouncing && !skater->motion.moving);
    for (int i = 0; i < 2; ++i) panels[i].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

static void checkChibi(NSArray *cat, NSArray *bear) {
    SpriteView *s = [SpriteView new];
    NSMutableArray *full = [cat mutableCopy];
    while (full.count < PET_GREETING_ROWS * PET_COLS) [full addObject:cat[0]];
    s.frames = full;
    s.chibiStrip = [bear subarrayWithRange:NSMakeRange(0, 3 * PET_COLS)];
    s->motion.rest = 1.6;
    for (int row = 0; row < PET_GREETING_ROWS; ++row) {
        PetFrame input = {.row=row, .col=5};
        [s showFrame:[s movementPose:input following:YES fast:YES wiggle:row == PET_RUN paused:NO scale:1 dt:.02]];
        if (row <= PET_RUN) assert(s.currentImage == s.chibiStrip[row * PET_COLS + 5]);
        else if (row == PET_SWAT || row == PET_LOOK) assert(s.currentImage == s.chibiStrip[8]);
        else assert(s.currentImage == full[row * PET_COLS + 5]);
        for (int follow = 0; follow < 2; ++follow) {
            [s showFrame:[s movementPose:input following:follow fast:!follow wiggle:NO paused:NO scale:1 dt:.02]];
            if (row <= PET_RUN) assert([s.chibiStrip containsObject:s.currentImage]);
            else if (row == PET_SWAT || row == PET_LOOK) assert(s.currentImage == s.chibiStrip[8]);
            else assert(s.currentImage == full[row * PET_COLS + 5]);
        }
    }
    s->motion.working = true;
    [s showFrame:[s movementPose:(PetFrame){.row=PET_WALK} following:YES fast:YES wiggle:NO paused:NO scale:1 dt:.02]];
    assert(s.currentImage == full[PET_WALK * PET_COLS]);
}

// A mouse that crosses the pet after a call must not turn a dash into a hover.
// A wide display also outlasts the finite jump strip and old speed cutoff.
static void checkCommittedSkate(NSArray *cat, NSArray *bear, BOOL cross) {
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    panels[1].simulateVisible = NO;
    [app justOnePet:nil];
    SpriteView *s = pets[0];
    s.skateStrip = [bear subarrayWithRange:NSMakeRange(0, 3 * PET_COLS)];
    NSRect work = NSMakeRect(0, 0, 4000, 900);
    for (int i = 0; i < 130; ++i) [app advanceGroupAt:NSMakePoint(300,450) work:work dt:.04];
    NSPoint to = NSMakePoint(3380,450);
    wiggleAt(app, to, work);
    assert(s.skating);
    double goal = s->motion.target_x, before = s->motion.x;
    assert(fabs(goal-3302)<1);
    NSPoint cursor = to;
    for (int i = 0; i < 180; ++i) {
        if (i == 31 && cross) cursor = NSMakePoint(s->motion.x, -s->motion.y);
        [app advanceGroupAt:cursor work:work dt:.04];
        if (fabs(goal - s->motion.x) <= 1) break;
        assert(s->motion.moving && s->motion.x > before && s->motion.target_x == goal);
        assert(s.skating);
        before = s->motion.x;
    }
    assert(fabs(s->motion.x-goal) <= 1);
    for (int i = 0; i < 20; ++i) [app advanceGroupAt:cursor work:work dt:.04];
    assert(!s.skating && s->motion.speed <= 195);
    panels[0].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}


static void checkSkating(NSArray *cat, NSArray *bear, BOOL solo) {
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"ignoreClicks"];
    if (solo) {
        panels[1].simulateVisible = NO;
        [app justOnePet:nil];
    }
    SpriteView *skater = pets[0];
    // Distinct cells let us check the order without private artwork.
    NSArray *strip = [bear subarrayWithRange:NSMakeRange(0, 3 * PET_COLS)];
    skater.skateStrip = strip;
    NSRect work = NSMakeRect(0, 0, 1440, 900);
    // A solo pet walks in on launch. Neither that nor a short 60 pt
    // movement should count as a skating chase.
    for (int i = 0; i < 75; ++i) {
        [app advanceGroupAt:NSMakePoint(950, 450) work:work dt:.04];
        assert(!skater.skating);
    }
    for (int i = 0; i < 25; ++i) {
        [app advanceGroupAt:NSMakePoint(1010, 450) work:work dt:.04];
        assert(!skater.skating);
    }
    // Call the skater using a deliberate wiggle, solo or paired.
    double start = skater->motion.x;
    NSPoint to = NSMakePoint(1100, 450);
    wiggleAt(app, to, work);
    assert(skater->motion.travel < 72 && skater.currentImage == strip[0]);
    // Stop early in the approach. He must complete the turn in place,
    // holding a pause at the same frame even if the pointer moves.
    for (int i = 1; i < 48; ++i) {
        if (i == 16) {
            [app pause:nil];
            NSImage *frozen = skater.currentImage;
            for (int j = 0; j < 10; ++j)
                [app advanceGroupAt:NSMakePoint(1200, 450) work:work dt:.04];
            assert(skater.currentImage == frozen);
            [app pause:nil];
        }
        assert([app advanceGroupAt:to work:work dt:.04]);
        assert(!pets[1].skating);
        if (i >= 12) assert(!skater->motion.moving && fabs(skater->motion.x - start - 90) < 1);
        assert(skater.currentImage == strip[i < 8 ? i : i < 40 ? i + 8 : 47]);
    }
    // An ordinary movement, then another deliberate call.
    for (int i = 48; i < 80; ++i) {
        [app advanceGroupAt:NSMakePoint(1320, 450) work:work dt:.04];
        assert(!skater.skating);
    }
    to = NSMakePoint(900, 450);
    wiggleAt(app, to, work);
    assert(skater.skating);
    [app setValue:@YES forKey:@"cornerPeek"];
    [app advanceGroupAt:to work:work dt:.04];
    assert(!skater.skating);
    assert(loadArt(skater, [NSURL fileURLWithPath:@"miso.png"]) && !skater.skateStrip);
    for (int i = 0; i < 2; ++i) panels[i].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

static void checkFastMode(NSArray *cat, NSArray *bear) {
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"ignoreClicks"];
    SpriteView *skater = pets[0], *rider = pets[1];
    NSMenu *menu = [NSMenu new];
    skater.controls = menu;
    [app addModeItems:menu];
    NSMenuItem *fast = [menu itemWithTitle:@"Fast mode"];
    assert(fast && fast.hidden);
    rider.runStyle = RunMotorbike;
    rider.frames = [bear subarrayWithRange:NSMakeRange(0, PET_ROWS * PET_COLS)];
    [app updateMovementItems];
    assert(!fast.hidden && fast.state == NSControlStateValueOn);
    skater.skateStrip = [bear subarrayWithRange:NSMakeRange(0, 3 * PET_COLS)];
    NSRect work = NSMakeRect(0, 0, 1440, 900);
    [app advanceGroupAt:NSMakePoint(200, 450) work:work dt:.04];
    for (int i = 0; i < 25; ++i) {
        [app advanceGroupAt:NSMakePoint(260, 450) work:work dt:.04];
        if (rider->motion.moving) {
            int col = (int)(rider->motion.stride * PET_COLS);
            assert(rider.currentImage == rider.frames[PET_WALK * PET_COLS + col]);
        }
    }
    wiggleAt(app, NSMakePoint(1100,450), work);
    BOOL braking = NO, nodded = NO;
    for (int i = 0; i < 100; ++i) {
        [app advanceGroupAt:NSMakePoint(1100, 450) work:work dt:.04];
        double travel = rider->motion.travel;
        if (travel >= 72) {
            int col = (int)(pet_phase(travel / 140) * PET_COLS);
            assert(rider.currentImage == rider.frames[PET_RUN * PET_COLS + col]);
            if (rider->motion.speed <= 265) braking = YES;
        } else if (!rider->motion.moving) {
            NSUInteger row = [rider.frames indexOfObjectIdenticalTo:rider.currentImage] / PET_COLS;
            assert(row == PET_SWAT || row == PET_IDLE);
            if (row == PET_SWAT) nodded = YES;
        }
    }
    assert(braking && nodded);
    // A companion's copy of the menu controls both animations. Stop a jump
    // in progress and stay in the normal gait for the rest of the trip.
    NSPoint back = NSMakePoint(200, 450);
    wiggleAt(app, back, work);
    for (int i = 0; i < 25 && rider->motion.travel < 100; ++i)
        [app advanceGroupAt:back work:work dt:.04];
    assert(skater.skating && rider->motion.travel >= 100);
    NSMenu *local = [app controlsFor:rider];
    [local performActionForItemAtIndex:[local indexOfItemWithTitle:@"Fast mode"]];
    assert(fast.state == NSControlStateValueOff);
    for (int i = 0; i < 65; ++i) {
        [app advanceGroupAt:back work:work dt:.04];
        assert(!skater.skating);
        for (SpriteView *pet in @[rider, skater]) if (pet->motion.moving)
            assert([pet.frames indexOfObjectIdenticalTo:pet.currentImage] / PET_COLS == PET_WALK);
    }
    [menu performActionForItemAtIndex:[menu indexOfItem:fast]];
    [app setValue:@YES forKey:@"cornerPeek"];
    [app updateMovementItems];
    assert(fast.hidden && fast.state == NSControlStateValueOn);
    for (int i = 0; i < 80; ++i) {
        [app advanceGroupAt:back work:work dt:.04];
        assert(!skater.skating);
        assert([rider.frames indexOfObjectIdenticalTo:rider.currentImage] / PET_COLS != PET_RUN);
    }
    assert(loadArt(rider, [NSURL fileURLWithPath:@"miso.png"]) && rider.runStyle == RunNormal);
    for (int i = 0; i < 2; ++i) panels[i].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

static void checkRiderAwake(NSArray *cat, NSArray *bear) {
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"ignoreClicks"];
    SpriteView *main = pets[0], *rider = pets[1];
    NSMenu *menu = [NSMenu new];
    main.controls = menu;
    [app addModeItems:menu];
    [app changeMode:WHEEL_SLEEP forSprite:rider];
    assert(rider->motion.sleeping);
    rider.runStyle = RunMotorbike;
    rider.frames = [bear subarrayWithRange:NSMakeRange(0, PET_ROWS * PET_COLS)];
    assert(!rider->motion.sleeping && !rider.canSleep);
    NSMenu *copy = [app controlsFor:rider];
    NSMenuItem *sleep = [copy itemWithTitle:@"Sleep Mode"];
    assert(sleep && sleep.hidden && ![app validateMenuItem:sleep]);
    assert(![menu itemWithTitle:@"Sleep Mode"].hidden);
    [app toggleSleep:sleep];
    [app changeMode:WHEEL_SLEEP forSprite:rider];
    pet_sleep(&rider->motion, true);
    assert(!rider->motion.sleeping);

    // The other pet can doze normally. The rider keeps blinking and
    // still responds to pats with the awake gesture after a long idle.
    for (int i = 0; i < 800; ++i) {
        [app advanceGroupAt:NSMakePoint(400, 450) work:NSMakeRect(0, 0, 1200, 900) dt:.04];
        assert(!pet_asleep(&rider->motion) && !rider->motion.sleeping);
        assert([rider.frames indexOfObjectIdenticalTo:rider.currentImage] / PET_COLS != PET_NAP);
    }
    assert([main.frames indexOfObjectIdenticalTo:main.currentImage] / PET_COLS == PET_NAP);
    assert([rider.frames indexOfObjectIdenticalTo:rider.currentImage] / PET_COLS == PET_IDLE);
    assert(rider->motion.rest > 24);
    pet_press_begin(&rider->motion, 40, 0, 0);
    assert(pet_press_update(&rider->motion, 40.1, 0, 0, true) == PET_TAP);
    assert(rider->motion.touch.effect_row == 0);
    [app changeMode:WHEEL_WORK forSprite:rider];
    [app changeMode:WHEEL_SLEEP forSprite:rider];
    assert(rider->motion.working && !rider->motion.sleeping);

    // Rebinding a main menu that hides Sleep must not hide it for a buddy.
    rider.runStyle = RunNormal;
    main.runStyle = RunMotorbike;
    [app bindModes:menu to:main];
    assert(main->motion.rest == 0 && [menu itemWithTitle:@"Sleep Mode"].hidden);
    copy = [app controlsFor:rider];
    sleep = [copy itemWithTitle:@"Sleep Mode"];
    assert(sleep && !sleep.hidden && [app validateMenuItem:sleep]);
    [app toggleSleep:sleep];
    assert(rider->motion.sleeping && !main->motion.sleeping);
    for (int i = 0; i < 2; ++i) panels[i].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

static void checkSwimming(NSArray *cat, NSArray *bear) {
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"ignoreClicks"];
    SpriteView *swimmer = pets[0];
    swimmer.frames = [cat subarrayWithRange:NSMakeRange(0, PET_ROWS * PET_COLS)];
    swimmer.runStyle = RunSwimming;
    NSMenu *menu = [NSMenu new];
    [app addModeItems:menu];
    NSMenuItem *fast = [menu itemWithTitle:@"Fast mode"];
    assert(!fast.hidden && fast.state == NSControlStateValueOn);
    NSRect work = NSMakeRect(0, 0, 1440, 900);
    [app advanceGroupAt:NSMakePoint(200, 450) work:work dt:.04];
    for (int i = 0; i < 25; ++i) {
        [app advanceGroupAt:NSMakePoint(260, 450) work:work dt:.04];
        assert(!swimmer.swimming);
        if (swimmer->motion.moving)
            assert([swimmer.frames indexOfObjectIdenticalTo:swimmer.currentImage] / PET_COLS == PET_WALK);
    }
    // Even a short qualifying sweep must show all 16 frames in sequence.
    NSPoint to = NSMakePoint(350, 450);
    wiggleAt(app, to, work);
    assert(swimmer->motion.travel < 72 && swimmer.currentImage == swimmer.frames[PET_RUN * PET_COLS]);
    double dt = .9 / PET_COLS;
    for (int i = 1; i < PET_COLS; ++i) {
        assert([app advanceGroupAt:to work:work dt:dt]);
        if (i == 7) {
            [app pause:nil];
            for (int j = 0; j < 5; ++j) [app advanceGroupAt:NSMakePoint(1000, 450) work:work dt:dt];
            [app pause:nil];
        }
        if (i >= 9) assert(!swimmer->motion.moving && fabs(swimmer->motion.x - 271) < 1);
        assert(swimmer.currentImage == swimmer.frames[PET_RUN * PET_COLS + i]);
    }
    [app advanceGroupAt:to work:work dt:dt];
    assert(!swimmer.swimming);
    // A longer sweep loops, ignores a cursor reversal and respects the shared switch.
    for (int i = 0; i < 48; ++i) [app advanceGroupAt:to work:work dt:dt];
    wiggleAt(app, NSMakePoint(1300, 450), work);
    for (int i = 0; i < PET_COLS; ++i)
        [app advanceGroupAt:NSMakePoint(1300, 450) work:work dt:dt];
    assert(swimmer.swimming && swimmer.currentImage == swimmer.frames[PET_RUN * PET_COLS]);
    [app advanceGroupAt:NSMakePoint(150, 450) work:work dt:dt];
    assert(swimmer.swimming && !swimmer->motion.left);
    [menu performActionForItemAtIndex:[menu indexOfItem:fast]];
    [app advanceGroupAt:NSMakePoint(150, 450) work:work dt:dt];
    assert(!swimmer.swimming && [swimmer.frames indexOfObjectIdenticalTo:swimmer.currentImage] / PET_COLS == PET_WALK);
    [menu performActionForItemAtIndex:[menu indexOfItem:fast]];
    [app setValue:@YES forKey:@"cornerPeek"];
    [app advanceGroupAt:to work:work dt:dt];
    assert(!swimmer.swimming);
    for (int i = 0; i < 2; ++i) panels[i].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

@interface TestFighter : SpriteView
@property uint32_t pick, draws;
@end
@implementation TestFighter
- (uint32_t)boxingDraw { ++_draws; return _pick; }
@end

// With a very close destination the motion stops before the opening
// action. Test all five draws, then a missing and an invalid strip.
static void checkBoxingOpeners(NSArray *cat, NSArray *bear) {
    TestFighter *fighter = [TestFighter new];
    fighter.runStyle = RunBoxing;
    fighter.frames = cat;
    NSArray *roll = [bear subarrayWithRange:NSMakeRange(0, PET_COLS)];
    for (int pick = 0; pick < 7; ++pick) {
        fighter.pick = pick % 5;
        fighter.draws = 0;
        fighter.startStrip = pick == 5 ? nil : pick == 6 ? @[roll[0]] : roll;
        fighter->motion = (Pet){.moving=true, .width=1920, .height=900};
        BOOL rolling = pick == 0;
        double dt = rolling ? .60 / PET_COLS : 1.0 / PET_COLS;
        PetFrame step = {.x=300, .y=400, .row=PET_RUN};
        double previous = step.x;
        for (int i = 0; i < (rolling ? PET_COLS : 7); ++i) {
            PetFrame pose = [fighter movementPose:step following:YES fast:YES wiggle:!i paused:NO scale:1 dt:dt];
            [fighter showFrame:pose];
            assert(fighter.boxing && !fighter.startingBike && !pose.left);
            assert(fighter.currentImage == (rolling ? roll[i] : cat[PET_RUN * PET_COLS + i]));
            assert(pose.x >= previous && pose.x < 360 && (rolling || pose.x == 300));
            previous = pose.x;
            if (i == 8) {
                PetFrame held = [fighter movementPose:step following:YES fast:YES wiggle:NO paused:YES scale:1 dt:dt];
                assert(held.x == previous && fighter.currentImage == roll[i]);
            }
            step = (PetFrame){.x=360, .y=400, .left=true};
            fighter->motion.moving = false;
        }
        if (rolling) assert(previous > 300);
        for (int col = 7; col < PET_COLS; ++col) {
            PetFrame pose = [fighter movementPose:step following:YES fast:YES wiggle:NO paused:NO scale:1 dt:dt];
            [fighter showFrame:pose];
            assert(fighter.boxing && !pose.left && fighter.currentImage == cat[PET_RUN * PET_COLS + col]);
            assert(pose.x >= previous && (col < 13 ? pose.x < 360 : pose.x == 360));
            previous = pose.x;
            dt = 1.0 / PET_COLS;
        }
        assert([fighter movementPose:step following:YES fast:YES wiggle:NO paused:NO scale:1 dt:dt].row == PET_IDLE);
        assert(!fighter.boxing && fighter.draws == (pick < 5 ? 1u : 0u));
    }
    // A call from within the bounce radius never draws an opener.
    fighter.draws = 0;
    fighter.startStrip = roll;
    WiggleTracker tracker = {.center={50, 0}, .targeting=YES};
    PetTarget target = {0};
    BOOL rush = [fighter prepareFollow:&target tracker:&tracker slot:0 wiggle:YES following:YES fast:YES scale:1 edge:NO];
    [fighter movementPose:(PetFrame){0} following:YES fast:YES wiggle:rush paused:NO scale:1 dt:.02];
    assert(fighter.bouncing && !fighter.boxing && !fighter.draws);
}

static void checkBoxingDash(NSArray *cat, NSArray *bear) {
    checkBoxingOpeners(cat, bear);
    SpriteView *fighter = [SpriteView new];
    fighter.runStyle = RunBoxing;
    fighter->motion.moving = true;
    double dt = 1.0 / PET_COLS;
    PetFrame step = {.row=PET_RUN};
    assert([fighter movementPose:step following:YES fast:YES wiggle:NO paused:NO scale:1 dt:dt].row == PET_WALK);
    // One guard, jab and cross. Only the dash loops during a longer
    // trip. Turning follows the new heading, and pausing holds the frame.
    for (int i = 0; i < 25; ++i) {
        step.left = i >= 10;
        PetFrame pose = [fighter movementPose:step following:YES fast:YES wiggle:(i == 0) paused:NO scale:1 dt:dt];
        assert(fighter.boxing && pose.left == step.left && pose.row == PET_RUN);
        assert(pose.col == (i < 13 ? i : 7 + (i-13)%6));
        if (i == 8) {
            for (int j = 0; j < 5; ++j)
                assert([fighter movementPose:step following:YES fast:YES wiggle:NO paused:YES scale:1 dt:dt].col == i);
        }
    }
    fighter->motion.moving = false;
    for (int i = 13; i < PET_COLS; ++i) {
        PetFrame pose = [fighter movementPose:(PetFrame){0} following:YES fast:YES wiggle:NO paused:NO scale:1 dt:dt];
        assert(pose.row == PET_RUN && pose.col == i && pose.left);
    }
    assert([fighter movementPose:(PetFrame){0} following:YES fast:YES wiggle:NO paused:NO scale:1 dt:dt].row == PET_IDLE);
    assert(!fighter.boxing);
    // A cross-screen trip stays in the dash until it arrives.
    fighter->motion.moving = true;
    for (int i = 0; i <= 64; ++i) {
        PetFrame pose = [fighter movementPose:step following:YES fast:YES wiggle:(i==0) paused:NO scale:1 dt:dt];
        assert(pose.row == PET_RUN && pose.col < 13);
    }
    assert(fighter.boxing);
    // Exercise the actual gesture and physics, including a free companion.
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"ignoreClicks"];
    fighter = pets[1];
    fighter.runStyle = RunBoxing;
    NSRect work = NSMakeRect(0,0,2400,900);
    NSPoint to = NSMakePoint(1900,450);
    [app advanceGroupAt:NSMakePoint(300,450) work:work dt:.02];
    wiggleAt(app, to, work);
    assert(fighter.boxing && fighter.currentImage == fighter.frames[PET_RUN*PET_COLS]);
    BOOL sprint = NO, guard = NO;
    for (int i=0; i<180; ++i) {
        [app advanceGroupAt:to work:work dt:.02];
        if (i == 115) assert(fighter.boxing && fighter->motion.speed == 570);
        int index = (int)[fighter.frames indexOfObjectIdenticalTo:fighter.currentImage];
        if (fighter.boxing) {
            int col = index % PET_COLS;
            assert(index / PET_COLS == PET_RUN);
            if (col >= 7 && col < 13) {
                assert(fighter->motion.moving && fighter->motion.speed > 0);
                if (fighter->motion.speed == 570) sprint = YES;
            }
            if (!fighter->motion.moving) {
                assert(col >= 13);
                guard = YES;
            }
        }
    }
    assert(sprint && guard && !fighter.boxing && !fighter->motion.moving && fabs(fighter->motion.x - 1979) < 1);
    fighter->motion.moving = true;
    [fighter movementPose:step following:YES fast:YES wiggle:YES paused:NO scale:1 dt:dt];
    assert([fighter movementPose:step following:YES fast:NO wiggle:NO paused:NO scale:1 dt:dt].row == PET_WALK);
    assert(!fighter.boxing);
    assert([fighter movementPose:step following:NO fast:YES wiggle:NO paused:NO scale:1 dt:dt].row == PET_WALK);
    for (int i = 0; i < 2; ++i) panels[i].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

static void checkPersianLeap(NSArray *cat, NSArray *bear) {
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"ignoreClicks"];
    SpriteView *sardaar = pets[0];
    NSPanel *panel = panels[0];
    NSArray *strip = [bear subarrayWithRange:NSMakeRange(0, 3 * PET_COLS)];
    sardaar.leapStrip = strip;
    sardaar.chibiStrip = [bear subarrayWithRange:NSMakeRange(3 * PET_COLS, 3 * PET_COLS)];
    NSRect work = NSMakeRect(0, 0, 1440, 900);
    [app advanceGroupAt:NSMakePoint(200, 450) work:work dt:.02];
    for (int i = 0; i < 30; ++i) {
        [app advanceGroupAt:NSMakePoint(260, 450) work:work dt:.02];
        assert(!sardaar.leaping);
    }
    NSPoint to = NSMakePoint(510, 450);
    wiggleAt(app, to, work);
    NSRect start = panel.frame;
    assert(sardaar->motion.travel < 72 && sardaar.currentImage == strip[0]);
    for (int i = 1; i < 26; ++i) {
        [app advanceGroupAt:to work:work dt:.02];
        assert(NSEqualRects(start, panel.frame));
        assert([strip indexOfObjectIdenticalTo:sardaar.currentImage] < PET_COLS);
    }
    assert(sardaar->motion.x > NSMidX(start) + 100);
    CGFloat previous = NSMidX(start);
    for (int i = 26; i < 56; ++i) {
        assert([app advanceGroupAt:to work:work dt:.02]);
        assert([strip indexOfObjectIdenticalTo:sardaar.currentImage] / PET_COLS == 1);
        assert(NSMidX(panel.frame) >= previous && NSContainsRect(work, panel.frame));
        previous = NSMidX(panel.frame);
        if (i == 41) {
            NSRect mid = panel.frame;
            assert(NSMidX(mid) > NSMidX(start) && NSMidX(mid) < 431 && NSMidY(mid) == NSMidY(start) + 40);
            NSImage *frozen = sardaar.currentImage;
            [app pause:nil];
            for (int j = 0; j < 8; ++j) [app advanceGroupAt:to work:work dt:.02];
            assert(NSEqualRects(mid, panel.frame) && sardaar.currentImage == frozen);
            [app pause:nil];
        }
    }
    // The caller moves away during the transformation. The whole landing
    // stays in place and walking resumes smoothly after the last frame.
    NSPoint next = NSMakePoint(1120,510);
    NSRect planted = NSZeroRect;
    for (int i = 56; i <= 84; ++i) {
        [app advanceGroupAt:i == 56 ? to : next work:work dt:.02];
        if (i == 56) planted = panel.frame;
        assert(!sardaar->motion.moving && fabs(sardaar->motion.x - 431) < 1);
        assert(NSEqualRects(panel.frame,planted) && NSMidX(panel.frame) == round(sardaar->motion.x));
        assert([strip indexOfObjectIdenticalTo:sardaar.currentImage] / PET_COLS == 2);
    }
    [app advanceGroupAt:next work:work dt:.02];
    assert(!sardaar.leaping && NSEqualRects(panel.frame,planted));
    assert([sardaar.chibiStrip containsObject:sardaar.currentImage]);
    [app advanceGroupAt:next work:work dt:.02];
    assert(sardaar->motion.moving && NSMidX(panel.frame) - NSMidX(planted) <= 4);
    // A full-width call lands in the assigned spot, even though ordinary
    // running couldn't cover the gap before the last flight frame.
    work = NSMakeRect(0, 0, 3400, 900);
    for (int i = 0; i < 80; ++i) [app advanceGroupAt:to work:work dt:.02];
    NSPoint wide = NSMakePoint(2110, 450);
    wiggleAt(app, wide, work);
    CGFloat launch = NSMidX(panel.frame);
    previous = launch;
    int bounds = 0;
    BOOL inAir = NO;
    for (int i = 1; i <= 240 && sardaar.leaping; ++i) {
        [app advanceGroupAt:wide work:work dt:.02];
        CGFloat x = NSMidX(panel.frame);
        assert(x >= previous && x - previous < 20);
        BOOL lifted = NSMidY(panel.frame) > NSMidY(start) + 4;
        if (lifted && !inAir) ++bounds;
        inAir = lifted;
        previous = x;
    }
    assert(bounds == 8 && previous == 2031 && !sardaar->motion.moving);
    // A click during the hold must grab the visible figure.
    for (int i = 0; i < 30; ++i) [app advanceGroupAt:wide work:work dt:.02];
    NSPoint far = NSMakePoint(3000, 450);
    wiggleAt(app, far, work);
    for (int i = 0; i < 18; ++i) [app advanceGroupAt:far work:work dt:.02];
    assert(sardaar.leaping && sardaar->motion.x > NSMidX(panel.frame) + 80);
    NSPoint aim = [panel convertPointToScreen:NSMakePoint(80, 45)];
    [sardaar mouseDown:petMouse(panel, NSEventTypeLeftMouseDown, aim, 1, 1)];
    assert(sardaar->motion.touch.state == PET_WAIT && sardaar->motion.x == NSMidX(panel.frame));
    [app advanceGroupAt:aim work:work dt:.02];
    assert(!sardaar.leaping);
    pet_press_cancel(&sardaar->motion);
    [app setValue:@YES forKey:@"cornerPeek"];
    for (int i = 0; i < 60; ++i) {
        [app advanceGroupAt:far work:work dt:.02];
        assert(!sardaar.leaping);
    }
    assert(loadArt(sardaar, [NSURL fileURLWithPath:@"miso.png"]) && !sardaar.leapStrip);
    for (int i = 0; i < 2; ++i) panels[i].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

// Keep moving beyond the landing. Edge mode keeps the floor at the sill,
// leaves room for a full arc and never restarts the leap during this chase.
static void checkPinnedLeap(NSArray *frames, double scale) {
    SpriteView *sardaar = [SpriteView new];
    NSArray *strip = [frames subarrayWithRange:NSMakeRange(0, 3 * PET_COLS)];
    sardaar.leapStrip = strip;
    sardaar->motion = (Pet){.moving=true, .edge=true, .width=1920, .height=900, .travel=75,
                            .group_pointer={.active=true, .dx=10}};
    double floorY = 900 - PET_HEIGHT * scale;
    for (int i = 0; i < 150; ++i) {
        PetFrame step = {.row=PET_WALK, .x=300 + 7*i, .y=floorY, .left=i >= 30};
        PetFrame pose = [sardaar movementPose:step following:YES fast:YES wiggle:(i == 0) paused:NO scale:scale dt:.02];
        if (i < 26) {
            assert(pose.x == 300 && pose.y == floorY);
        } else if (i < 56) {
            assert(!pose.left && pose.y <= floorY && pose.y >= floorY - 40 * scale);
            if (i == 41) assert(pose.y == floorY - 40 * scale && sardaar.currentImage == strip[24]);
        } else {
            assert(pose.x == step.x && pose.y == floorY);
            if (i < 85) assert([strip indexOfObjectIdenticalTo:sardaar.currentImage] / PET_COLS == 2);
            else assert(!sardaar.leaping && pose.row == PET_WALK);
        }
        [sardaar showFrame:pose];
    }
}

static void checkCornerPeek(NSArray *cat) {
    // Give both pets the same synthetic break rows to exercise pair timing.
    NSMutableArray *sheet = [cat mutableCopy];
    while (sheet.count < PET_SOCIAL_ROWS * PET_COLS) [sheet addObject:cat[0]];
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(sheet, sheet, nil, 1, pets, panels);
    [app setValue:@YES forKey:@"cornerPeek"];
    [app pairBreaks];
    assert(pets[0].partner == pets[1] && pets[1].partner == pets[0]);
    NSRect work = NSMakeRect(0, 25, 1440, 860), left = NSMakeRect(-1280, 40, 1280, 760);
    NSPoint mouse = NSMakePoint(200, 490);
    [app advanceGroupAt:mouse work:work dt:.04];
    NSRect home[] = {panels[0].frame, panels[1].frame};
    for (int i = 0; i < 2; ++i) {
        assert(pets[i].peek == 0 && NSContainsRect(work, home[i]));
        assert(NSMidX(home[i]) > NSMaxX(work) - 2 * PET_WIDTH && NSMidY(home[i]) < NSMinY(work) + PET_HEIGHT);
    }
    assert(NSMidX(home[0]) != NSMidX(home[1]));
    // Move on this display, rest long enough for a classic pair to start
    // a scene, then cross to a second display with both heads tucked.
    for (int i = 0; i < 350; ++i) {
        BOOL away = i >= 225;
        NSPoint point = i < 25 ? NSMakePoint(1200 - 40 * i, 490) : mouse;
        if (away) point = NSMakePoint(-1200 + 8 * (i - 225), 350);
        [app advanceGroupAt:point work:(away ? left : work) dt:.04];
        for (int j = 0; j < 2; ++j) {
            assert(NSEqualRects(home[j], panels[j].frame));
            assert(!pets[j].onBreak && !pets[j].hiddenForBreak);
            if (away) assert(pets[j].peek == 1);
        }
    }

    // Click a visible pixel of the tucked companion, never the empty space above it.
    SpriteView *pet = pets[1];
    ClickPanel *panel = panels[1];
    NSRect visible = NSIntersectionRect(pet.bounds, pet.imageRect);
    assert(NSHeight(visible) > 0 && NSMaxY(visible) < NSHeight(pet.bounds));
    NSPoint empty = [panel convertPointToScreen:NSMakePoint(80, NSMaxY(visible) + 1)];
    [app advanceGroupAt:empty work:work dt:0];
    assert(panel.ignoresMouseEvents && ![pet hoveredAt:empty]);
    NSPoint head = NSZeroPoint;
    for (int y = 2; y < NSMaxY(visible) && !head.y; y += 2) {
        for (int x = 2; x < NSMaxX(visible); x += 2) {
            if ([pet overPet:NSMakePoint(x, y)]) { head = NSMakePoint(x, y); break; }
        }
    }
    assert(head.y > 0);
    NSPoint aim = [panel convertPointToScreen:head];
    [app advanceGroupAt:aim work:work dt:0];
    assert(!panel.ignoresMouseEvents && [pet hoveredAt:aim]);
    [pet mouseDown:petMouse(panel, NSEventTypeLeftMouseDown, aim, 15, 1)];
    [pet mouseUp:petMouse(panel, NSEventTypeLeftMouseUp, aim, 15.1, 1)];
    for (int i = 0; i < 225; ++i) {
        [app advanceGroupAt:mouse work:work dt:.04];
        assert(pets[0].peek == 1 && !pet.onBreak && !pets[0].onBreak);
        if (i == 24) assert(pet.peek == 0 && NSEqualRects(pet.imageRect, pet.bounds));
    }
    assert(pet.peek == 1 && pet.canTakeBreak);
    [app changeMode:WHEEL_EXTRA forSprite:pet];
    for (int i = 0; i < 25; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(pet.onBreak && !pet.peek && pets[0].hiddenForBreak);
    [app changeMode:WHEEL_WORK forSprite:pet];
    [app changeMode:WHEEL_SLEEP forSprite:pets[0]];
    for (int i = 0; i < 100; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(pet->motion.working && !pet.peek && !pet.onBreak);
    assert(pets[0]->motion.sleeping && !pets[0].peek && !pets[0].hiddenForBreak);
    for (int i = 0; i < 2; ++i) panels[i].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

static void checkAnimalPeek(NSArray *cat, NSArray *bear, CGFloat scale) {
    SpriteView *pets[2];
    ClickPanel *panels[2];
    OfflineMiso *app = clickPair(cat, bear, nil, scale, pets, panels);
    pets[0].peekStrip = readSprites([NSURL fileURLWithPath:@"peek.png"], 1);
    assert(pets[0].peekStrip.count == PET_COLS);
    [app setValue:@YES forKey:@"cornerPeek"];
    NSRect work = NSMakeRect(0, 60, 1440, 820);
    NSPoint far = NSMakePoint(100, 720);
    for (int i=0; i<600; ++i) [app advanceGroupAt:far work:work dt:.05];
    for (int i=0; i<2; ++i) {
        assert(pets[i].peek == 1 && !pets[i]->motion.moving);
        assert([pets[i] overPet:NSMakePoint(80*scale, 20*scale)]);
        assert(![pets[i] overPet:NSMakePoint(80*scale, 70*scale)]);
        assert(panels[i].ignoresMouseEvents);
    }
    assert([pets[0].peekStrip containsObject:pets[0].currentImage]);
    NSRect oldHome = panels[1].frame;
    NSPoint head = [panels[1] convertPointToScreen:NSMakePoint(80*scale, 20*scale)];
    [app advanceGroupAt:head work:work dt:.04];
    [pets[1] mouseDown:petMouse(panels[1], NSEventTypeLeftMouseDown, head, 40, 1)];
    NSPoint drop = NSMakePoint(450, 385);
    [pets[1] mouseDragged:petMouse(panels[1], NSEventTypeLeftMouseDragged, drop, 40.2, 1)];
    [pets[1] mouseUp:petMouse(panels[1], NSEventTypeLeftMouseUp, drop, 40.3, 1)];
    // Use a fixed synthetic display regardless of the machine running the test.
    pet_drag_to(&pets[1]->motion, drop.x, -drop.y, 0, -NSMaxY(work), 1440, 820, scale);
    for (int i=0; i<55; ++i) [app advanceGroupAt:far work:work dt:.04];
    assert(!pets[1].peek && pets[1]->motion.touch.placed && NSMidX(panels[1].frame) < 550);
    for (int i=0; i<500; ++i) [app advanceGroupAt:far work:work dt:.04];
    assert(pets[1].peek == 1 && NSEqualRects(panels[1].frame, oldHome));
    for (int i=0; i<2; ++i) panels[i].simulateVisible = NO;
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
}

static void checkPetClicks(NSArray *cat, NSArray *bear, CGFloat scale) {
    NSRect work = NSMakeRect(0, 25, 1440, 860);
    NSPoint middle = NSMakePoint(720, 460);
    NSArray *effects = readSprites([NSURL fileURLWithPath:@"affection.png"], PET_EFFECT_ROWS);
    assert(effects.count == PET_EFFECT_ROWS * PET_EFFECT_COLS);
    for (int target = 0; target < 2; ++target) @autoreleasepool {
        SpriteView *pets[2];
        ClickPanel *panels[2];
        OfflineMiso *app = clickPair(cat, bear, effects, scale, pets, panels);
        [app setValue:@NO forKey:@"cornerPeek"];
        for (int i = 0; i < 96; ++i) [app advanceGroupAt:middle work:work dt:1./24];
        assert(NSMidX(panels[0].frame) < middle.x && NSMidX(panels[1].frame) > middle.x);
        assert(panels[0].ignoresMouseEvents && panels[1].ignoresMouseEvents);

        // Aim at the original body position for a full second. Following
        // the pet's updated frame here would mask the dodging regression.
        ClickPanel *panel = panels[target];
        NSRect original = panel.frame;
        NSPoint aim = [panel convertPointToScreen:NSMakePoint(80 * scale, 45 * scale)];
        BOOL moving = NO;
        for (double elapsed = 0; elapsed < 1.2; ) {
            double dt = moving ? 1./60 : 1./24;
            elapsed += dt;
            double t = MIN(1, elapsed);
            NSPoint mouse = NSMakePoint(middle.x + t * (aim.x - middle.x), middle.y + t * (aim.y - middle.y));
            moving = [app advanceGroupAt:mouse work:work dt:dt];
            assert(NSEqualRects(panel.frame, original));
        }
        assert(!panel.ignoresMouseEvents && panels[1-target].ignoresMouseEvents);
        assert([pets[target] hoveredAt:aim]);
        SpriteView *pet = pets[target];
        NSPoint empty = [panel convertPointToScreen:NSMakePoint(2 * scale, 122 * scale)];
        [pet mouseDown:petMouse(panel, NSEventTypeLeftMouseDown, empty, 1, 1)];
        [pet mouseUp:petMouse(panel, NSEventTypeLeftMouseUp, empty, 1.1, 1)];
        assert(!app.wheelCount && pet_effect(&pet->motion) == -1);

        // Pat immediately on release, even for AppKit's double/triple
        // clicks. Only the touched pet reacts, and never opens the wheel.
        for (int i = 0; i < 3; ++i) {
            double t = 2 + .2 * i;
            [pet mouseDown:petMouse(panel, NSEventTypeLeftMouseDown, aim, t, i + 1)];
            assert(pet->motion.touch.state == PET_WAIT && !app.wheelCount);
            NSPoint jitter = NSMakePoint(aim.x + 2, aim.y - 2);
            [pet mouseUp:petMouse(panel, NSEventTypeLeftMouseUp, jitter, t + .1, i + 1)];
            [app advanceGroupAt:aim work:work dt:1./60];
            assert(!app.wheelCount && pet->motion.touch.state == PET_NONE);
            assert([pet valueForKey:@"effect"] == effects[i * PET_EFFECT_COLS]);
            assert(pet_effect(&pets[1-target]->motion) == -1 && NSEqualRects(panel.frame, original));
        }
        for (int i = 0; i < 35; ++i) [app advanceGroupAt:aim work:work dt:1./24];
        assert(![pet valueForKey:@"effect"]);

        // The timer must detect a stationary hold before mouse-up. Its
        // eventual release must neither pet the character nor reopen it.
        [app pause:nil];
        [pet mouseDown:petMouse(panel, NSEventTypeLeftMouseDown, aim, 5, 1)];
        [pet checkHoldAt:aim time:5.39 down:YES];
        assert(!app.wheelCount);
        [pet checkHoldAt:aim time:5.41 down:YES];
        assert(app.wheelCount == 1 && app.wheelTarget == pet);
        [pet mouseUp:petMouse(panel, NSEventTypeLeftMouseUp, aim, 5.6, 1)];
        assert(app.wheelCount == 1 && pet_effect(&pet->motion) == -1);
        [app pause:nil];

        // If another app consumes the release, clear the pending press.
        [pet mouseDown:petMouse(panel, NSEventTypeLeftMouseDown, aim, 6, 1)];
        [pet checkHoldAt:aim time:6.6 down:NO];
        assert(pet->motion.touch.state == PET_NONE && app.wheelCount == 1);
        [pet rightMouseDown:petMouse(panel, NSEventTypeRightMouseDown, aim, 7, 1)];
        assert(app.menuTarget == pet && app.wheelCount == 1);

        // Preserve where the pet was picked up through movement of the
        // window itself, including a drag longer than the hold threshold.
        int direction = target ? 1 : -1;
        NSRect neighbor = panels[1-target].frame;
        [pet mouseDown:petMouse(panel, NSEventTypeLeftMouseDown, aim, 8, 1)];
        for (int i = 1; i <= 7; ++i) {
            NSPoint to = NSMakePoint(aim.x + i * 10 * direction, aim.y + i * 3);
            [pet mouseDragged:petMouse(panel, NSEventTypeLeftMouseDragged, to, 8 + i * .1, 1)];
            [app advanceGroupAt:to work:work dt:1./60];
            assert(pet->motion.touch.state == PET_DRAG && !panel.ignoresMouseEvents);
            assert(NSEqualRects(panel.frame, NSOffsetRect(original, i * 10 * direction, i * 3)));
            assert(NSEqualRects(panels[1-target].frame, neighbor));
        }
        aim = NSMakePoint(aim.x + 70 * direction, aim.y + 21);
        [pet mouseUp:petMouse(panel, NSEventTypeLeftMouseUp, aim, 8.8, 1)];
        for (int i = 0; i < 30; ++i) [app advanceGroupAt:aim work:work dt:1./24];
        assert(NSEqualRects(panel.frame, NSOffsetRect(original, 70 * direction, 21)));
        assert(NSEqualRects(panels[1-target].frame, neighbor));
        assert(pet->motion.touch.state == PET_NONE && app.wheelCount == 1 && pet_effect(&pet->motion) == -1);

        // Moving well beyond the pet should restart the chase.
        for (int i = 1; i <= 60; ++i) {
            NSPoint away = NSMakePoint(aim.x + 7 * direction * i, aim.y);
            [app advanceGroupAt:away work:work dt:1./60];
        }
        assert(direction * (NSMidX(panel.frame) - aim.x) > 120);
        for (int i = 0; i < 2; ++i) panels[i].simulateVisible = NO;
        [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
    }
}

// Keep the panels hidden. Synthetic mouse positions travel through real
// screen-to-window conversions, including a drag retained by the pet panel.
@interface OfflineWheel : ActionWheel
@property int action, dismissals;
@end
@implementation OfflineWheel
- (void)makeKeyAndOrderFront:(id)sender {}
- (void)dismiss:(int)action {
    self.action = action;
    self.dismissals++;
    [super dismiss:action];
}
@end

static void wheelKey(ActionWheel *wheel, unsigned short code, NSString *key) {
    [wheel sendEvent:[NSEvent keyEventWithType:NSEventTypeKeyDown location:NSZeroPoint
        modifierFlags:0 timestamp:0 windowNumber:wheel.windowNumber context:nil
        characters:key charactersIgnoringModifiers:key isARepeat:NO keyCode:code]];
}

static void checkRaceShortcut(void) {
    NSRect area = workAreaAt(NSZeroPoint);
    // When the wheel is clamped, the original lift can land on Race.
    NSPoint origin = NSMakePoint(NSMinX(area)+75, NSMaxY(area)-90);
    OfflineWheel *wheel = [[OfflineWheel alloc] initAt:origin focus:NO awake:NO];
    WheelFace *face = (WheelFace *)wheel.contentView;
    NSPoint point = [wheel convertPointFromScreen:origin];
    assert([face actionAt:point] == WheelRace && [face actionAt:NSMakePoint(150,145)] == WheelClose);
    WheelButton *race = face.buttons[WheelRace-WheelFocus];
    assert([face actionAt:NSMakePoint(150,131)] == WheelClose);
    assert([[face titleForAction:WheelRace] isEqual:@"Race"]);
    [wheel sendEvent:petMouse(wheel,NSEventTypeLeftMouseUp,origin,1,1)];
    assert(!wheel.dismissals && face.highlight == WheelOutside);
    [wheel mouseMoved:petMouse(wheel,NSEventTypeMouseMoved,origin,2,0)];
    assert(face.highlight == WheelRace && race.isHighlighted);
    [wheel sendEvent:petMouse(wheel,NSEventTypeLeftMouseDown,origin,3,1)];
    assert(!wheel.dismissals);
    [wheel sendEvent:petMouse(wheel,NSEventTypeLeftMouseUp,origin,4,1)];
    assert(wheel.dismissals == 1 && wheel.action == WheelRace);

    // Arrow navigation wraps past the new wedge in both directions.
    wheelKey(wheel,124,@"");
    assert(face.highlight == WheelFocus);
    wheelKey(wheel,123,@"");
    assert(face.highlight == WheelRace);
    wheelKey(wheel,126,@"");
    assert(face.highlight == WheelFriends);
    wheelKey(wheel,125,@"");
    assert(face.highlight == WheelRace);
    wheelKey(wheel,36,@"\r");
    assert(wheel.dismissals == 2 && wheel.action == WheelRace);
    wheelKey(wheel,48,@"\t");
    wheelKey(wheel,49,@" ");
    assert(wheel.dismissals == 3 && wheel.action == WheelClose);
    wheelKey(wheel,15,@"r");
    assert(wheel.dismissals == 4 && wheel.action == WheelRace);
    assert([race.accessibilityRole isEqual:NSAccessibilityButtonRole]);
    assert([race.accessibilityHelp containsString:@"Beat Sprint"]);
    [race performClick:nil];
    assert(wheel.dismissals == 5 && wheel.action == WheelRace);
    [wheel close];

    OfflineMiso *app = [OfflineMiso new];
    SpriteView *pet = [[SpriteView alloc] initWithFrame:NSMakeRect(0,0,PET_WIDTH,PET_HEIGHT)];
    [app performWheelAction:WheelRace forSprite:pet];
    assert(!app.raceURL); // opening pet has already been removed
    [app setValue:pet forKey:@"sprite"];
    [app performWheelAction:WheelClose forSprite:pet];
    assert(!app.raceURL);
    [app performWheelAction:WheelRace forSprite:pet];
    assert([app.raceURL.absoluteString isEqual:@"https://houfu72.com/miso-desktop-pet/Pocket/"]);
}

static void checkWheel(void) {
    NSRect work = NSMakeRect(-1450, 60, 1450, 850);
    assert(NSEqualRects(wheelRect(NSMakePoint(-700, 480), work), NSMakeRect(-850, 330, 300, 300)));
    assert(NSEqualRects(wheelRect(NSMakePoint(-1440, 50), work), NSMakeRect(-1450, 60, 300, 300)));
    assert(NSEqualRects(wheelRect(NSMakePoint(-7, 915), work), NSMakeRect(-300, 610, 300, 300)));
    NSPoint center = NSMakePoint(400,400);
    OfflineWheel *wheel = [[OfflineWheel alloc] initAt:center focus:NO awake:NO];
    assert(!wheel.isVisible && (wheel.styleMask & NSWindowStyleMaskNonactivatingPanel));
    WheelFace *face = (WheelFace *)wheel.contentView;
    assert([face actionAt:NSMakePoint(150,150)] == WheelClose);
    assert([face actionAt:NSMakePoint(150,193)] == WheelClose);
    assert([face actionAt:NSMakePoint(150,194)] == WheelFocus);
    assert([face actionAt:NSMakePoint(150,292)] == WheelFocus);
    assert([face actionAt:NSMakePoint(150,293)] == WheelOutside);
    assert([[face titleForAction:WheelFocus] isEqual:@"Focus"]);
    assert([[face titleForAction:WheelAwake] isEqual:@"Awake"]);
    NSBitmapImageRep *rep = [face bitmapImageRepForCachingDisplayInRect:face.bounds];
    [face cacheDisplayInRect:face.bounds toBitmapImageRep:rep];
    assert([rep colorAtX:1 y:1].alphaComponent < .1);
    assert(WheelCount == 7 && face.buttons.count == WheelCount + 1);
    for (int i = 0; i < WheelCount; ++i) {
        int action = WheelFocus+i;
        WheelButton *button = face.buttons[i];
        assert(button.tag == action && [button.accessibilityLabel isEqual:[face titleForAction:action]]);
        assert([face actionAt:NSMakePoint(NSMidX(button.frame), NSMidY(button.frame))] == action);
        // Sample each wedge from just inside one seam to just inside the other.
        for (int offset = -25; offset <= 25; ++offset) {
            double angle = i*2*M_PI/7 + offset*M_PI/180;
            for (int r = 44; r < 142; ++r)
                assert([face actionAt:NSMakePoint(150+r*sin(angle),150+r*cos(angle))] == action);
            assert([face actionAt:NSMakePoint(150+42*sin(angle),150+42*cos(angle))] == WheelClose);
            assert([face actionAt:NSMakePoint(150+143*sin(angle),150+143*cos(angle))] == WheelOutside);
        }
        NSPoint point = NSMakePoint(round(150+92*sin(i*2*M_PI/7)),round(150+92*cos(i*2*M_PI/7)));
        NSColor *pixel = [rep colorAtX:point.x * rep.pixelsWide/WHEEL_SIZE
                                     y:(WHEEL_SIZE-point.y) * rep.pixelsHigh/WHEEL_SIZE];
        assert(pixel.alphaComponent > .9);
        NSPoint screen = [wheel convertPointToScreen:point];
        [wheel mouseMoved:petMouse(wheel,NSEventTypeMouseMoved,screen,1,0)];
        assert(face.highlight == action);
        [wheel sendEvent:petMouse(wheel,NSEventTypeLeftMouseDown,screen,2,1)];
        assert(wheel.dismissals == i);
        [wheel sendEvent:petMouse(wheel,NSEventTypeLeftMouseUp,screen,3,1)];
        assert(wheel.dismissals == i+1 && wheel.action == action);
    }
    [wheel sendEvent:petMouse(wheel,NSEventTypeLeftMouseDown,center,4,1)];
    [wheel sendEvent:petMouse(wheel,NSEventTypeLeftMouseUp,center,5,1)];
    assert(wheel.dismissals == WheelCount+1 && wheel.action == -1);
    [wheel sendEvent:petMouse(wheel,NSEventTypeLeftMouseDown,[wheel convertPointToScreen:NSZeroPoint],6,1)];
    assert(wheel.dismissals == WheelCount+2 && wheel.action == -1);
    wheelKey(wheel,53,@"\033");
    assert(wheel.dismissals == WheelCount+3 && wheel.action == -1);
    [wheel close];

    // A stationary first lift can be directly over an action at the screen
    // edge. It must keep the wheel open, with a subsequent click selecting.
    NSRect area = workAreaAt(center);
    NSPoint edge = NSMakePoint(NSMaxX(area)-110, NSMinY(area)+55);
    NSPanel *source = [[NSPanel alloc] initWithContentRect:NSMakeRect(edge.x-40, edge.y-30, 160,128)
        styleMask:NSWindowStyleMaskBorderless backing:NSBackingStoreBuffered defer:NO];
    wheel = [[OfflineWheel alloc] initAt:edge focus:YES awake:YES];
    face = (WheelFace *)wheel.contentView;
    assert([[face titleForAction:WheelFocus] isEqual:@"Stop"]);
    assert(![[face titleForAction:WheelAwake] isEqual:@"Awake"]);
    assert([face actionAt:[wheel convertPointFromScreen:edge]] == WheelAwake);
    [wheel present:^(__unused int action) {}];
    [NSApp sendEvent:petMouse(source,NSEventTypeLeftMouseUp,edge,1,1)];
    assert(!wheel.dismissals);
    [NSApp sendEvent:petMouse(wheel,NSEventTypeLeftMouseDown,edge,2,1)];
    assert(!wheel.dismissals);
    [NSApp sendEvent:petMouse(wheel,NSEventTypeLeftMouseUp,edge,3,1)];
    assert(wheel.dismissals == 1 && wheel.action == WheelAwake);
    [wheel close];

    wheel = [[OfflineWheel alloc] initAt:edge focus:NO awake:NO];
    face = (WheelFace *)wheel.contentView;
    NSPoint target = [wheel convertPointToScreen:NSMakePoint(230,200)];
    [wheel present:^(__unused int action) {}];
    [NSApp sendEvent:petMouse(source,NSEventTypeLeftMouseDragged,target,1,1)];
    assert(!wheel.dismissals && face.highlight == WheelStash);
    [NSApp sendEvent:petMouse(source,NSEventTypeLeftMouseUp,target,2,1)];
    assert(wheel.dismissals == 1 && wheel.action == WheelStash);
    [wheel close];
    wheel = [[OfflineWheel alloc] initAt:edge focus:NO awake:NO];
    face = (WheelFace *)wheel.contentView;
    target = [wheel convertPointToScreen:NSMakePoint(76,208)];
    [wheel present:^(__unused int action) {}];
    [NSApp sendEvent:petMouse(source,NSEventTypeLeftMouseDragged,target,1,1)];
    assert(!wheel.dismissals && face.highlight == WheelRace);
    [NSApp sendEvent:petMouse(source,NSEventTypeLeftMouseUp,target,2,1)];
    assert(wheel.dismissals == 1 && wheel.action == WheelRace);
    [wheel close];
    [source close];
}

static void checkWork(SpriteView *view, NSURL *folder) {
    OfflineMiso *app = [OfflineMiso new];
    view.actions = app;
    [app setValue:view forKey:@"sprite"];
    NSMenu *menu = [NSMenu new];
    [app addModeItems:menu];
    NSMenuItem *pause = [menu itemWithTitle:@"Pause Chasing"];
    NSMenuItem *sleep = [menu itemWithTitle:@"Sleep Mode"];
    NSMenuItem *work = [menu itemWithTitle:@"Working Mode"];
    NSMenuItem *rest = [menu itemWithTitle:@"Take a Break Together"];
    assert(pause && sleep && work && rest.hidden);
    [app pause:pause];
    [app toggleWork:work];
    assert([work.title isEqual:@"Stop Working"] && [pause.title isEqual:@"Pause Chasing"]);
    assert(![app validateMenuItem:pause]);
    [app toggleSleep:sleep];
    assert([work.title isEqual:@"Working Mode"] && [sleep.title isEqual:@"Wake Up"]);
    [view showWheel];
    assert(app.wheelCount == 1 && [sleep.title isEqual:@"Wake Up"]);
    [app changeMode:WHEEL_SLEEP forSprite:view];
    assert([sleep.title isEqual:@"Sleep Mode"] && [app validateMenuItem:pause]);
    [app toggleSleep:sleep];
    [app changeMode:WHEEL_WORK forSprite:view];
    assert([work.title isEqual:@"Stop Working"] && [sleep.title isEqual:@"Sleep Mode"]);

    NSURL *strip = [NSURL fileURLWithPath:@"work.png"];
    view.workStrip = readSprites(strip, 1);
    assert(view.workStrip.count == PET_COLS && !readFrames(strip));
    NSArray *original = view.frames;
    for (int rows = PET_ROWS; rows <= PET_GREETING_ROWS; ++rows) @autoreleasepool {
        // Lightweight blank fixtures let us distinguish the overlay's hit
        // region from a work scene already drawn by a newer character.
        NSBitmapImageRep *rep = [[NSBitmapImageRep alloc] initWithBitmapDataPlanes:NULL
            pixelsWide:PET_WIDTH * 2 * PET_COLS pixelsHigh:PET_HEIGHT * 2 * rows
            bitsPerSample:8 samplesPerPixel:4 hasAlpha:YES isPlanar:NO
            colorSpaceName:NSDeviceRGBColorSpace bytesPerRow:0 bitsPerPixel:0];
        memset(rep.bitmapData, 0, rep.bytesPerRow * rep.pixelsHigh);
        NSData *png = [rep representationUsingType:NSBitmapImageFileTypePNG properties:@{}];
        NSString *uri = [@"data:image/png;base64," stringByAppendingString:[png base64EncodedStringWithOptions:0]];
        NSString *name = [NSString stringWithFormat:@"Sheet %d", rows];
        NSURL *saved = nil;
        NSString *error = saveCartoon(@{@"name": name, @"png": uri}, folder, &saved);
        if (rows == 8) { assert(error && !saved); continue; }
        assert(!error && [app loadSheet:saved]);
        assert(view.frames.count == (NSUInteger)rows * PET_COLS);
        pet_work(&view->motion, true);
        BOOL overlay = rows < PET_WORK_ROWS, social = rows >= PET_SOCIAL_ROWS;
        [app displayFrame:(PetFrame){.row=PET_WORK, .col=7, .desk=true}];
        assert(view.currentImage == view.frames[(overlay ? PET_IDLE : PET_WORK) * PET_COLS + 7]);
        assert(view.deskOverlay == (overlay ? view.workStrip[7] : nil));
        assert([view overPet:NSMakePoint(13,23)] == overlay);
        assert(rest.hidden == !social && [app validateMenuItem:rest] == social);
        if (rows == PET_GREETING_ROWS) {
            pet_press_begin(&view->motion, 1, 0, 0);
            assert(pet_press_update(&view->motion, 1.1, 0, 0, true) == PET_TAP);
            [app displayFrame:pet_reaction_frame(&view->motion, (PetFrame){.row=PET_WORK, .desk=true}, rows)];
            assert(view.currentImage == view.frames[PET_DESK_HELLO * PET_COLS]);
            assert(view.supportsBreaks && !view.onBreak && view->motion.working);
        }
        if (social) [app changeMode:WHEEL_EXTRA forSprite:view];
        for (int row = PET_SNACK; row <= PET_SHOULDERS; ++row) {
            [app displayFrame:(PetFrame){.row=row, .col=13, .desk=true}];
            int expected = social ? row * PET_COLS + 13 : (overlay ? PET_IDLE : PET_WORK) * PET_COLS;
            assert(view.currentImage == view.frames[expected]);
            assert(![app validateMenuItem:rest]);
        }
    }
    assert(petAtlases(folder).count == 5);
    view.frames = original;
    [view showWheel];
    assert(app.wheelCount == 2 && [work.title isEqual:@"Stop Working"]);
    [app changeMode:WHEEL_WORK forSprite:view];
    [app displayFrame:(PetFrame){0}];
    assert(rest.hidden && [work.title isEqual:@"Working Mode"]);
    assert([NSFileManager.defaultManager removeItemAtURL:folder error:nil]);
}

static void checkPictures(SpriteView *view, NSURL *folder) {
    NSBitmapImageRep *rep = [[NSBitmapImageRep alloc] initWithCGImage:
        [view.frames[0] CGImageForProposedRect:NULL context:nil hints:nil]];
    NSData *photo = [rep representationUsingType:NSBitmapImageFileTypeJPEG properties:@{}];
    NSFileManager *fm = NSFileManager.defaultManager;
    assert([fm createDirectoryAtURL:folder withIntermediateDirectories:NO attributes:nil error:nil]);
    assert(screenshotsInFolder(folder, nil).itemArray.firstObject.image == nil);
    for (int i = 0; i < 7; i++) {
        NSString *name = [NSString stringWithFormat:@"Screenshot 2026-12-%02d at 12.00.00.jpg", i+1];
        NSURL *url = [folder URLByAppendingPathComponent:name];
        assert([photo writeToURL:url atomically:YES]);
        assert([fm setAttributes:@{NSFileModificationDate:[NSDate dateWithTimeIntervalSince1970:i+100]}
                     ofItemAtPath:url.path error:nil]);
    }
    NSURL *unrelated = [folder URLByAppendingPathComponent:@"portrait.jpeg"];
    assert([photo writeToURL:unrelated atomically:YES]);
    NSMenu *menu = screenshotsInFolder(folder, nil);
    assert(menu.numberOfItems == 7); // five pictures, separator, folder
    assert([menu.itemArray.firstObject.toolTip containsString:@"2026-12-07"]);
    assert([menu.itemArray[4].toolTip containsString:@"2026-12-03"]);
    assert(menu.itemArray.firstObject.image != nil);
    NSImage *jpeg = readPicture(unrelated);
    assert(jpeg.size.width > 0);
    view.pictures = @[jpeg,view.frames[5]];
    [view showFrame:(PetFrame){.row=PET_WALK, .col=11}];
    assert(view.currentImage == view.pictures[1]);
    assert([view overPet:NSMakePoint(80,45)]);
    assert(![view overPet:NSMakePoint(0,0)]);
    [view showFrame:(PetFrame){.row=PET_NAP, .col=11}];
    assert(view.currentImage == jpeg);
    view.frames = nil;
    [view showFrame:(PetFrame){.row=PET_WORK, .col=11, .desk=true}];
    assert(view.currentImage == jpeg && view.deskOverlay == view.workStrip[11]);
    assert([fm removeItemAtURL:folder error:nil]);
}

static void checkRestingGroup(OfflineMiso *app, NSMenuItem *group, NSPoint mouse, NSRect work) {
    // Keep each view's identity across a promotion, independently of menu order.
    SpriteView *pets[PET_LIMIT] = {[app valueForKey:@"sprite"]};
    int count = 1;
    for (Companion *pet in [app valueForKey:@"companions"]) pets[count++] = pet.view;
    assert(count == PET_LIMIT);
    for (int i = 0; i < 40; ++i) {
        mouse.x += 10;
        [app advanceGroupAt:mouse work:work dt:.04];
    }
    for (int i = 0; i < 125; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    NSRect parked[PET_LIMIT];
    for (int j = 0; j < count; ++j) parked[j] = pets[j].window.frame;

    // A full minute covers several of the old time-driven roaming cycles.
    for (int i = 0; i < 1500; ++i) {
        if (i == 500 || i == 1000) {
            NSMenu *pick = [group.submenu itemWithTitle:@"Main Pet"].submenu;
            [pick performActionForItemAtIndex:[pick indexOfItemWithTitle:i == 500 ? @"Cat" : @"Bear"]];
            assert([app valueForKey:@"sprite"] == pets[i == 500 ? 1 : 0]);
        }
        assert(![app advanceGroupAt:mouse work:work dt:.04]);
        for (int j = 0; j < count; ++j) assert(NSEqualRects(pets[j].window.frame, parked[j]));
    }
    for (int i = 0; i < 40; ++i) {
        mouse.x -= 12;
        [app advanceGroupAt:mouse work:work dt:.04];
    }
    for (int j = 0; j < count; ++j) assert(!NSEqualRects(pets[j].window.frame, parked[j]));
}

static void checkCompanions(NSURL *folder) {
    OfflineMiso *app = [OfflineMiso new];
    SpriteView *view = [[SpriteView alloc] initWithFrame:NSMakeRect(0, 0, PET_WIDTH, PET_HEIGHT)];
    view.actions = app;
    view.workStrip = readSprites([NSURL fileURLWithPath:@"work.png"], 1);
    view.bed = [[NSImage alloc] initWithContentsOfFile:@"bed.png"];
    NSPanel *main = petPanel(view);
    [app setValue:main forKey:@"panel"];
    [app setValue:view forKey:@"sprite"];
    [app setValue:@1 forKey:@"scale"];
    NSMenu *menu = [NSMenu new];
    view.controls = menu;
    [app addModeItems:menu];
    NSMenuItem *group = [menu addItemWithTitle:@"Companions" action:nil keyEquivalent:@""];
    [app setValue:group forKey:@"companionsItem"];
    NSMutableArray *presets = [NSMutableArray array];
    [app setValue:presets forKey:@"presets"];
    NSFileManager *fm = NSFileManager.defaultManager;
    assert([fm createDirectoryAtURL:folder withIntermediateDirectories:NO attributes:nil error:nil]);
    NSURL *cat = [NSURL fileURLWithPath:@"miso.png"];
    NSURL *bear = [NSURL fileURLWithPath:@"bear.png"];
    [app addPreset:@"Cat" url:cat];
    [app addPreset:@"Bear" url:bear];
    for (int i = 2; i < PET_LIMIT; ++i) {
        NSString *name = [NSString stringWithFormat:@"Pet %d", i];
        NSURL *url = [folder URLByAppendingPathComponent:[name stringByAppendingString:@".png"]];
        assert([fm copyItemAtURL:cat toURL:url error:nil]);
        [app addPreset:name url:url];
    }
    assert([app loadSheet:cat]);
    NSMenuItem *primary = [group.submenu itemWithTitle:@"Cat (main)"];
    assert(primary.state && !primary.enabled && ![app addCompanion:cat]);
    assert(![app addCompanion:[folder URLByAppendingPathComponent:@"missing.png"]]);
    NSPoint mouse = NSMakePoint(680, 400);
    NSRect work = NSMakeRect(0, 20, 1440, 860);
    [app advanceGroupAt:mouse work:work dt:.02];
    NSMenuItem *pause = [menu itemWithTitle:@"Pause Chasing"];
    [app pause:pause];
    [group.submenu performActionForItemAtIndex:[group.submenu indexOfItemWithTitle:@"Bear"]];
    Companion *buddy = [app companionForURL:bear];
    assert(buddy && ![app addCompanion:bear] && [group.submenu itemWithTitle:@"Bear"].state);
    [app advanceGroupAt:mouse work:work dt:.04];
    NSRect paused = buddy.panel.frame;
    SpriteView *other = buddy.view;
    assert(other->motion.started && NSContainsRect(work, paused));
    assert(other.bed && other.bed == view.bed && other.workStrip == view.workStrip);
    [app advanceGroupAt:NSMakePoint(30, 50) work:work dt:.04];
    assert(NSEqualRects(buddy.panel.frame, paused));
    [other showWheel];
    assert(app.wheelCount == 1 && app.wheelTarget == other);
    [group.submenu performActionForItemAtIndex:[group.submenu indexOfItemWithTitle:@"All Pets"]];
    NSArray *companions = [app valueForKey:@"companions"];
    assert(companions.count == PET_LIMIT - 1 && ![group.submenu itemWithTitle:@"All Pets"].enabled);
    [app allPets:nil];
    assert(companions.count == PET_LIMIT - 1 && [app companionForURL:bear] == buddy);
    [app changeMode:WHEEL_WORK forSprite:view];
    [app toggleClicks:nil];
    NSMenuItem *size = [NSMenuItem new];
    size.tag = 75;
    [app changeSize:size];
    for (int i = 0; i < 100; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert([menu itemWithTitle:@"Stop Working"] && main.ignoresMouseEvents);
    for (Companion *pet in companions) {
        assert(!pet.panel.isVisible && pet.panel.ignoresMouseEvents && !pet.view.busy);
        assert(NSWidth(pet.panel.frame) == 120 && NSContainsRect(work, pet.panel.frame));
    }
    // Each copied right-click menu has an explicit owner. Neither opening
    // nor using it changes the target of the global menu.
    NSMenu *local = [app controlsFor:other];
    NSMenuItem *mainWork = [menu itemWithTitle:@"Stop Working"];
    assert([local itemWithTitle:@"Working Mode"].representedObject == other);
    assert(mainWork.representedObject == view && ![app validateMenuItem:pause]);
    [local performActionForItemAtIndex:[local indexOfItemWithTitle:@"Working Mode"]];
    for (int i = 0; i < 90; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(view->motion.working && other->motion.working && view.deskOverlay && other.deskOverlay);
    assert(view->motion.berth != other->motion.berth && !NSIntersectsRect(main.frame, buddy.panel.frame));
    NSRect firstDesk = main.frame;
    [app changeMode:WHEEL_WORK forSprite:other];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(!other.busy && view->motion.working && NSEqualRects(main.frame, firstDesk));
    [app changeMode:WHEEL_SLEEP forSprite:other];
    for (int i = 0; i < 90; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(view.deskOverlay && other->motion.sleeping && other.imageRect.origin.y == 6.75);
    assert(!NSIntersectsRect(main.frame, buddy.panel.frame));
    NSRect bedFrame = buddy.panel.frame;
    NSPoint pillow = [buddy.panel convertPointToScreen:NSMakePoint(60, 35)];
    [other mouseDown:petMouse(buddy.panel, NSEventTypeLeftMouseDown, pillow, 1, 1)];
    [other mouseUp:petMouse(buddy.panel, NSEventTypeLeftMouseUp, pillow, 1.1, 1)];
    for (int i = 0; i < 15; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(other.imageRect.origin.x > 1 && other.imageRect.origin.y < 5);
    assert(other->motion.sleeping && NSEqualRects(bedFrame, buddy.panel.frame));
    for (int i = 0; i < 20; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(other.imageRect.origin.y == 6.75 && other->motion.sleeping && view->motion.working);
    local = [app controlsFor:other];
    assert([local itemWithTitle:@"Wake Up"].representedObject == other && [menu itemWithTitle:@"Sleep Mode"]);
    [local performActionForItemAtIndex:[local indexOfItemWithTitle:@"Wake Up"]];
    assert(!other.busy && view->motion.working);
    [app toggleClicks:nil];

    // Simulate two sheets sharing a paired scene without using private art.
    NSArray *oldMain = view.frames, *oldOther = other.frames;
    NSMutableArray *sheet = [oldMain mutableCopy];
    while (sheet.count < PET_SOCIAL_ROWS * PET_COLS) [sheet addObject:oldMain[0]];
    view.frames = [sheet copy];
    sheet[PET_SNACK * PET_COLS] = oldOther[0];
    other.frames = sheet;
    assert(![view sharesBreakWith:other]);
    sheet[PET_SNACK * PET_COLS] = oldMain[0];
    [app pairBreaks];
    assert(other.partner == view && view.partner == other && view.canTakeBreak);
    [app changeMode:WHEEL_EXTRA forSprite:view];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(view.onBreak && other.hiddenForBreak);
    assert(![other hoveredAt:[buddy.panel convertPointToScreen:NSMakePoint(60, 35)]]);
    assert(buddy.panel.ignoresMouseEvents);
    for (Companion *pet in companions) assert(pet.view.hiddenForBreak == (pet == buddy));
    for (int i = 0; i < 105; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(!view.onBreak && !other.hiddenForBreak);

    [app changeMode:WHEEL_WORK forSprite:other];
    for (int i = 0; i < 90; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(view.canTakeBreak && other.canTakeBreak);
    assert(![menu itemWithTitle:@"Take a Break Together"].hidden);
    NSRect deskA = main.frame, deskB = buddy.panel.frame;
    for (int i = 0; i < 260 && !view.onBreak; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(view.onBreak && other.hiddenForBreak && !view.canTakeBreak && !other.canTakeBreak);
    for (int i = 0; i < 105; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(!view.onBreak && !other.hiddenForBreak && view->motion.working && other->motion.working);
    assert(NSEqualRects(main.frame, deskA) && NSEqualRects(buddy.panel.frame, deskB));
    [app changeMode:WHEEL_EXTRA forSprite:other];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(other.onBreak && view.hiddenForBreak);
    [app changeMode:WHEEL_SLEEP forSprite:view];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(view->motion.sleeping && other->motion.working && !other.onBreak && !view.hiddenForBreak);
    assert(!view.canTakeBreak && !other.canTakeBreak);
    [menu performActionForItemAtIndex:[menu indexOfItemWithTitle:@"Wake Up"]];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(!view.busy && other->motion.working && other.canTakeBreak && ![app validateMenuItem:pause]);

    // At rest, a compatible pair also has Break on both wheels. Their shared
    // scene stays in place and pointer movement ends an automatic break.
    [app changeMode:WHEEL_WORK forSprite:other];
    assert(!view.busy && !other.busy && view.canTakeBreak && other.canTakeBreak);
    assert(wheel_tile(false, false, view.canTakeBreak) == 4);
    NSPoint near = NSMakePoint(1100, 790);
    for (int i = 0; i < 280 && !view.onBreak; ++i) [app advanceGroupAt:near work:work dt:.04];
    assert(view.onBreak && !view.busy && other.hiddenForBreak);
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(!view.onBreak && !other.hiddenForBreak);
    local = [app controlsFor:other];
    NSMenuItem *rest = [local itemWithTitle:@"Take a Break Together"];
    assert(!rest.hidden && [app validateMenuItem:rest]);
    [local performActionForItemAtIndex:[local indexOfItem:rest]];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(other.onBreak && !other.busy && view.hiddenForBreak && main.ignoresMouseEvents);
    [app changeMode:WHEEL_WORK forSprite:other];
    [app changeMode:WHEEL_SLEEP forSprite:view];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(!view.hiddenForBreak && !other.onBreak && view->motion.sleeping && other->motion.working);
    view.frames = oldMain;
    other.frames = oldOther;
    NSMenu *pick = [group.submenu itemWithTitle:@"Main Pet"].submenu;
    assert([pick itemWithTitle:@"Cat"].state);
    [pick performActionForItemAtIndex:[pick indexOfItemWithTitle:@"Bear"]];
    assert([app valueForKey:@"sprite"] == other && [app companionForURL:cat].view == view);
    assert(![app companionForURL:bear] && companions.count == PET_LIMIT - 1);
    assert(other->motion.working && view->motion.sleeping && mainWork.representedObject == other);
    assert([menu itemWithTitle:@"Stop Working"] && [[app controlsFor:view] itemWithTitle:@"Wake Up"]);
    [menu performActionForItemAtIndex:[menu indexOfItemWithTitle:@"Stop Working"]];
    assert(!other.busy && view->motion.sleeping && ![app validateMenuItem:pause]);
    [app changeMode:WHEEL_SLEEP forSprite:view];
    assert([app validateMenuItem:pause]);
    checkRestingGroup(app, group, mouse, work);

    // An unnamed session picture remains switchable without a file path.
    other.pictures = @[oldOther[0]];
    other.frames = nil;
    [app selectMain:nil];
    [app usePet:presets[0]];
    assert([app valueForKey:@"sprite"] == view);
    pick = [group.submenu itemWithTitle:@"Main Pet"].submenu;
    [pick performActionForItemAtIndex:[pick indexOfItemWithTitle:@"Your Picture"]];
    assert([app valueForKey:@"sprite"] == other && other.pictures.count == 1);
    [app usePet:presets[1]];
    assert(!other.pictures && [group.submenu itemWithTitle:@"Bear (main)"].state);
    NSMenuItem *stale = [[app controlsFor:view] itemWithTitle:@"Working Mode"];
    [app toggleCompanion:[group.submenu itemWithTitle:@"Pet 2"]];
    assert(companions.count == PET_LIMIT - 2);
    [group.submenu performActionForItemAtIndex:[group.submenu indexOfItemWithTitle:@"Just One Pet"]];
    assert(companions.count == 0 && [group.submenu itemWithTitle:@"Bear (main)"].state);
    [app toggleWork:stale];
    assert(!view.busy && !other.busy);
    [app toggleCompanion:[group.submenu itemWithTitle:@"Cat"]];
    assert(companions.count == 1);
    [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
    assert(companions.count == 0);
    assert([fm removeItemAtURL:folder error:nil]);
}

// Optional smoke test against an unpacked release. Exercise the actual
// first-cell pairing check and both wheels without reading user profiles.
static void checkRelease(NSString *bundle) {
    NSURL *resources = [[NSURL fileURLWithPath:bundle] URLByAppendingPathComponent:@"Contents/Resources"];
    NSURL *folder = [resources URLByAppendingPathComponent:@"pets"];
    NSDictionary *optional = @{@"Nasser (Rider).png": @(RunMotorbike), @"Husam (Swimmer).png": @(RunSwimming),
                               @"Houfu (Fighter).png": @(RunBoxing)};
    NSUInteger expected = 2;
    for (NSString *file in optional) {
        NSURL *sheet = [folder URLByAppendingPathComponent:file];
        if (![sheet checkResourceIsReachableAndReturnError:nil]) continue;
        ++expected;
        SpriteView *view = [SpriteView new];
        assert(loadArtFromResources(view, sheet, resources) && !view.skateStrip);
        assert(view.runStyle == [optional[file] unsignedIntegerValue]);
        assert(view.canSleep == (view.runStyle != RunMotorbike));
        if (view.runStyle == RunMotorbike && [[resources URLByAppendingPathComponent:@"nasser-start.png"] checkResourceIsReachableAndReturnError:nil])
            assert(view.startStrip.count == PET_COLS);
        if (view.runStyle == RunBoxing && [[resources URLByAppendingPathComponent:@"houfu-roll.png"] checkResourceIsReachableAndReturnError:nil])
            assert(view.startStrip.count == PET_COLS);
        assert(loadArtFromResources(view, sheet, folder) && view.runStyle == RunNormal);
        assert(view.canSleep && !view.startStrip);
        printf("%s passed.\n", file.UTF8String);
    }
    assert(petAtlases(folder).count == expected);
    @autoreleasepool {
        OfflineMiso *app = [OfflineMiso new];
        SpriteView *main = [[SpriteView alloc] initWithFrame:NSMakeRect(0, 0, PET_WIDTH, PET_HEIGHT)];
        NSPanel *panel = petPanel(main);
        [app setValue:main forKey:@"sprite"];
        [app setValue:panel forKey:@"panel"];
        [app setValue:@1 forKey:@"scale"];
        NSMenu *menu = [NSMenu new];
        main.controls = menu;
        [app addModeItems:menu];
        NSURL *a = [folder URLByAppendingPathComponent:@"Ittisak (Cute).png"];
        NSURL *b = [folder URLByAppendingPathComponent:@"Sardaar (Real).png"];
        assert([app loadSheet:a] && [app addCompanion:b]);
        SpriteView *other = [app companionForURL:b].view;
        assert(loadArtFromResources(main, a, resources) && loadArtFromResources(other, b, resources));
        assert(!main.leapStrip && !main.chibiStrip && !other.skateStrip);
        if ([[resources URLByAppendingPathComponent:@"sardaar-chibi.png"] checkResourceIsReachableAndReturnError:nil])
            assert(other.chibiStrip.count == 3 * PET_COLS);
        if ([[resources URLByAppendingPathComponent:@"ittisak-skating.png"] checkResourceIsReachableAndReturnError:nil])
            assert(main.skateStrip.count == 3 * PET_COLS);
        if ([[resources URLByAppendingPathComponent:@"sardaar-persian.png"] checkResourceIsReachableAndReturnError:nil])
            assert(other.leapStrip.count == 3 * PET_COLS);
        assert(!readActionStrip([resources URLByAppendingPathComponent:a.lastPathComponent], resources,
                                @"pets/Ittisak (Cute).png", @"ittisak-skating.png"));
        assert(main.partner == other && other.partner == main && main.supportsBreaks);
        assert(main.frames.count == PET_GREETING_ROWS * PET_COLS && other.frames.count == main.frames.count);
        for (int i = PET_SNACK * PET_COLS; i < PET_DESK_HELLO * PET_COLS; i++)
            assert([main.frames[i].TIFFRepresentation isEqual:other.frames[i].TIFFRepresentation]);
        NSRect area = NSMakeRect(0, 0, 1440, 900);
        NSPoint pointer = NSMakePoint(720, 450);
        for (int i = 0; i < 135; ++i) [app advanceGroupAt:pointer work:area dt:.04];
        assert(main->motion.scene == PET_SNACK && other.hiddenForBreak);
        for (int i = 0; i < 100; ++i) [app advanceGroupAt:pointer work:area dt:.04];
        assert(main.canTakeBreak && other.canTakeBreak);
        [app changeMode:WHEEL_EXTRA forSprite:other];
        [app advanceGroupAt:pointer work:area dt:.04];
        assert(other->motion.scene == PET_SHOULDERS && main.hiddenForBreak);
        for (int i = 0; i < 105; ++i) [app advanceGroupAt:pointer work:area dt:.04];
        [app changeMode:WHEEL_WORK forSprite:main];
        [app changeMode:WHEEL_WORK forSprite:other];
        for (int i = 0; i < 400 && !main.onBreak; ++i) [app advanceGroupAt:pointer work:area dt:.04];
        assert(main->motion.scene == PET_SNACK && other.hiddenForBreak);
        for (int i = 0; i < 105; ++i) [app advanceGroupAt:pointer work:area dt:.04];
        assert(main->motion.working && other->motion.working && !other.hiddenForBreak);
        [app changeMode:WHEEL_EXTRA forSprite:main];
        [app advanceGroupAt:pointer work:area dt:.04];
        assert(main->motion.scene == PET_SHOULDERS && other.hiddenForBreak);
        [app applicationWillTerminate:[NSNotification notificationWithName:NSApplicationWillTerminateNotification object:NSApp]];
        puts("Ittisak (Cute) and Sardaar (Real) passed.");
    }
}

int main(void) {
    @autoreleasepool {
        [NSApplication sharedApplication];
        checkUpdates();
        checkWheel();
        checkRaceShortcut();
        checkAwake();
        checkDeskTools();
        SpriteView *view = [[SpriteView alloc] initWithFrame:NSMakeRect(0, 0, PET_WIDTH, PET_HEIGHT)];
        checkHitTesting(view, @"miso");
        NSArray *cat = view.frames;
        checkHitTesting(view, @"bear");
        checkCommittedSkate(cat, view.frames, YES);
        checkCommittedSkate(cat, view.frames, NO);
        checkWiggles(cat, view.frames);
        checkSelecting(cat, view.frames);
        checkNearGroupCall(cat, view.frames, YES, NO);
        checkNearGroupCall(cat, view.frames, NO, NO);
        checkNearGroupCall(cat, view.frames, NO, YES);
        checkLandingWhileSelecting(cat, view.frames);
        checkChibi(cat, view.frames);
        checkSkating(cat, view.frames, YES);
        checkSkating(cat, view.frames, NO);
        checkFastMode(cat, view.frames);
        checkRiderAwake(cat, view.frames);
        checkSwimming(cat, view.frames);
        checkBoxingDash(cat, view.frames);
        checkPersianLeap(cat, view.frames);
        checkCornerPeek(cat);
        for (NSNumber *scale in @[@1, @.75, @1.5]) {
            checkPinnedLeap(cat, scale.doubleValue);
            checkAnimalPeek(cat, view.frames, scale.doubleValue);
            checkPetClicks(cat, view.frames, scale.doubleValue);
        }
        NSURL *temp = [NSFileManager.defaultManager.temporaryDirectory
                      URLByAppendingPathComponent:NSUUID.UUID.UUIDString isDirectory:YES];
        checkBundlePresets(temp);
        checkWork(view, temp);
        checkPictures(view, temp);
        checkCompanions(temp);
        NSString *bundle = NSProcessInfo.processInfo.environment[@"MISO_TEST_APP"];
        if (bundle.length) checkRelease(bundle);
        puts("Mac picture, mode, wheel, companion and screenshot checks passed.");
    }
}
