// Offline checks. No permission to read the user's screenshots is needed.
#define main miso_main
#import "../mac/Miso.m"
#undef main
#include <assert.h>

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
    assert([view overPet:NSMakePoint(140, 68)]);
    [view showFrame:(PetFrame){.left=true}];
    assert([view overPet:NSMakePoint(20, 68)]);
    if ([name isEqual:@"bear"]) assert(![view overPet:NSMakePoint(140, 68)]);
}

// Exercise menu actions without creating an overlay, scheduling ticks or
// enumerating private pets. Tests supply their own frames and work clock.
@interface OfflineMiso : Miso
@property NSUInteger wheelCount;
@property(weak) SpriteView *wheelTarget;
@property(weak) SpriteView *menuTarget;
@end
@implementation OfflineMiso
- (void)refresh {}
- (void)openWheelFor:(SpriteView *)sprite { self.wheelCount++; self.wheelTarget = sprite; }
- (void)showControlsFor:(SpriteView *)sprite { self.menuTarget = sprite; }
- (void)showSprite:(SpriteView *)sprite {}
@end

// Parse synthetic releases without starting a session or writing preferences.
static NSString *mockUpdate(NSDictionary *release) {
    BOOL checked;
    NSData *data = [NSJSONSerialization dataWithJSONObject:release options:0 error:nil];
    NSString *tag = misoMacUpdate(data, @"1.3.0", &checked);
    assert(checked);
    return tag;
}

static void checkUpdates(void) {
    NSDictionary *info = [NSDictionary dictionaryWithContentsOfURL:[NSURL fileURLWithPath:@"mac/Info.plist"] error:nil];
    assert([info[@"CFBundleShortVersionString"] isEqual:@"1.3.0"] && [info[@"CFBundleVersion"] isEqual:@"13"]);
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
    for (NSString *version in @[@"v1.3.0", @"v1.2.0", @"v1.1.99", @"v0.99.99", @"v2.1.0-rc", @"v2.0", @"2.0.0",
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

static void checkPetClicks(NSArray *cat, NSArray *bear, CGFloat scale) {
    NSRect work = NSMakeRect(0, 25, 1440, 860);
    NSPoint middle = NSMakePoint(720, 460);
    NSArray *effects = readSprites([NSURL fileURLWithPath:@"affection.png"], PET_EFFECT_ROWS);
    assert(effects.count == PET_EFFECT_ROWS * PET_EFFECT_COLS);
    for (int target = 0; target < 2; ++target) @autoreleasepool {
        OfflineMiso *app = [OfflineMiso new];
        SpriteView *pets[2];
        ClickPanel *panels[2];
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

// Hold the panel offscreen and exercise its AppKit-to-wheel coordinates.
@interface OfflineWheel : ActionWheel
@property int action;
@end
@implementation OfflineWheel
- (void)dismiss:(int)action { self.action = action; }
@end

static void checkWheel(void) {
    NSRect work = NSMakeRect(-1450, 60, 1450, 850);
    assert(NSEqualRects(wheelRect(NSMakePoint(-700, 480), work), NSMakeRect(-850, 330, 300, 300)));
    assert(NSEqualRects(wheelRect(NSMakePoint(-1440, 50), work), NSMakeRect(-1450, 60, 300, 300)));
    assert(NSEqualRects(wheelRect(NSMakePoint(-7, 915), work), NSMakeRect(-300, 610, 300, 300)));
    NSURL *url = [NSURL fileURLWithPath:@"wheel.png"];
    for (int row = 0; row < WHEEL_ROWS; row++) @autoreleasepool {
        NSArray<NSImage *> *tiles = wheelTiles(url, row);
        assert(tiles.count == WHEEL_COLS && NSEqualSizes(tiles[0].size, NSMakeSize(600, 600)));
        OfflineWheel *wheel = [[OfflineWheel alloc] initAt:NSMakePoint(400,400) tiles:tiles];
        assert(!wheel.isVisible && (wheel.styleMask & NSWindowStyleMaskNonactivatingPanel));
        NSImageView *face = (NSImageView *)wheel.contentView;
        NSPoint points[] = {{150,250}, {228,212}, {247,128}, {193,60}, {107,60}, {53,128}, {72,212}, {150,150}};
        for (int i = 0; i < WHEEL_COLS; i++) {
            int action = i == WHEEL_SECTORS ? -1 : i;
            [wheel sendEvent:[NSEvent mouseEventWithType:NSEventTypeLeftMouseUp location:points[i]
                modifierFlags:0 timestamp:0 windowNumber:wheel.windowNumber context:nil
                eventNumber:i clickCount:1 pressure:0]];
            assert(wheel.action == (i ? i - 1 : 0));
            [wheel mouseMoved:[NSEvent mouseEventWithType:NSEventTypeMouseMoved location:points[i]
                modifierFlags:0 timestamp:0 windowNumber:wheel.windowNumber context:nil
                eventNumber:i clickCount:0 pressure:0]];
            assert(face.image == tiles[action+1]);
            [wheel sendEvent:[NSEvent mouseEventWithType:NSEventTypeLeftMouseDown location:points[i]
                modifierFlags:0 timestamp:0 windowNumber:wheel.windowNumber context:nil
                eventNumber:i clickCount:1 pressure:1]];
            assert(wheel.action == action);
        }
        wheel.action = 8;
        [wheel sendEvent:[NSEvent keyEventWithType:NSEventTypeKeyDown location:NSZeroPoint
            modifierFlags:0 timestamp:0 windowNumber:wheel.windowNumber context:nil
            characters:@"\033" charactersIgnoringModifiers:@"\033" isARepeat:NO keyCode:53]];
        assert(wheel.action == -1);
        [wheel close];
    }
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
    [app performWheelAction:WHEEL_SLEEP forSprite:view];
    assert([sleep.title isEqual:@"Sleep Mode"] && [app validateMenuItem:pause]);
    [app toggleSleep:sleep];
    [app performWheelAction:WHEEL_WORK forSprite:view];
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
        if (social) [app performWheelAction:WHEEL_EXTRA forSprite:view];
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
    [app performWheelAction:WHEEL_WORK forSprite:view];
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
    [app performWheelAction:WHEEL_WORK forSprite:view];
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
    [app performWheelAction:WHEEL_WORK forSprite:other];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(!other.busy && view->motion.working && NSEqualRects(main.frame, firstDesk));
    [app performWheelAction:WHEEL_SLEEP forSprite:other];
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
    [app performWheelAction:WHEEL_EXTRA forSprite:view];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(view.onBreak && other.hiddenForBreak);
    assert(![other hoveredAt:[buddy.panel convertPointToScreen:NSMakePoint(60, 35)]]);
    assert(buddy.panel.ignoresMouseEvents);
    for (Companion *pet in companions) assert(pet.view.hiddenForBreak == (pet == buddy));
    for (int i = 0; i < 105; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(!view.onBreak && !other.hiddenForBreak);

    [app performWheelAction:WHEEL_WORK forSprite:other];
    for (int i = 0; i < 90; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(view.canTakeBreak && other.canTakeBreak);
    assert(![menu itemWithTitle:@"Take a Break Together"].hidden);
    NSRect deskA = main.frame, deskB = buddy.panel.frame;
    for (int i = 0; i < 260 && !view.onBreak; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(view.onBreak && other.hiddenForBreak && !view.canTakeBreak && !other.canTakeBreak);
    for (int i = 0; i < 105; ++i) [app advanceGroupAt:mouse work:work dt:.04];
    assert(!view.onBreak && !other.hiddenForBreak && view->motion.working && other->motion.working);
    assert(NSEqualRects(main.frame, deskA) && NSEqualRects(buddy.panel.frame, deskB));
    [app performWheelAction:WHEEL_EXTRA forSprite:other];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(other.onBreak && view.hiddenForBreak);
    [app performWheelAction:WHEEL_SLEEP forSprite:view];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(view->motion.sleeping && other->motion.working && !other.onBreak && !view.hiddenForBreak);
    assert(!view.canTakeBreak && !other.canTakeBreak);
    [menu performActionForItemAtIndex:[menu indexOfItemWithTitle:@"Wake Up"]];
    [app advanceGroupAt:mouse work:work dt:.04];
    assert(!view.busy && other->motion.working && other.canTakeBreak && ![app validateMenuItem:pause]);

    // At rest, a compatible pair also has Break on both wheels. Their shared
    // scene stays in place and pointer movement ends an automatic break.
    [app performWheelAction:WHEEL_WORK forSprite:other];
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
    [app performWheelAction:WHEEL_WORK forSprite:other];
    [app performWheelAction:WHEEL_SLEEP forSprite:view];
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
    [app performWheelAction:WHEEL_SLEEP forSprite:view];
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
    assert(petAtlases(folder).count == 2);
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
        [app performWheelAction:WHEEL_EXTRA forSprite:other];
        [app advanceGroupAt:pointer work:area dt:.04];
        assert(other->motion.scene == PET_SHOULDERS && main.hiddenForBreak);
        for (int i = 0; i < 105; ++i) [app advanceGroupAt:pointer work:area dt:.04];
        [app performWheelAction:WHEEL_WORK forSprite:main];
        [app performWheelAction:WHEEL_WORK forSprite:other];
        for (int i = 0; i < 400 && !main.onBreak; ++i) [app advanceGroupAt:pointer work:area dt:.04];
        assert(main->motion.scene == PET_SNACK && other.hiddenForBreak);
        for (int i = 0; i < 105; ++i) [app advanceGroupAt:pointer work:area dt:.04];
        assert(main->motion.working && other->motion.working && !other.hiddenForBreak);
        [app performWheelAction:WHEEL_EXTRA forSprite:main];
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
        SpriteView *view = [[SpriteView alloc] initWithFrame:NSMakeRect(0, 0, PET_WIDTH, PET_HEIGHT)];
        checkHitTesting(view, @"miso");
        NSArray *cat = view.frames;
        checkHitTesting(view, @"bear");
        for (NSNumber *scale in @[@1, @.75, @1.5]) checkPetClicks(cat, view.frames, scale.doubleValue);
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
