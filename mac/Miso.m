#import <AppKit/AppKit.h>
#import <ImageIO/ImageIO.h>
#import <UniformTypeIdentifiers/UniformTypeIdentifiers.h>
#include <sys/stat.h>
#include "../companions.h"
#import "Screenshots.h"
#import "CartoonMaker.h"
#import "ActionWheel.h"
#import "Updates.h"

static void showShots(void) {
    [screenshotMenu() popUpMenuPositioningItem:nil atLocation:NSEvent.mouseLocation inView:nil];
}

@class SpriteView;
@protocol SpriteActions
- (void)openWheelFor:(SpriteView *)sprite;
- (void)showControlsFor:(SpriteView *)sprite;
@end

@interface SpriteView : NSView {
    @public Pet motion;
}
@property(strong) NSArray<NSImage *> *frames;
@property(copy) NSArray<NSImage *> *pictures;
@property(weak) NSMenu *controls;
@property(strong) NSImage *bed;
@property(strong) NSArray<NSImage *> *workStrip;
@property(strong) NSArray<NSImage *> *effects;
@property(weak) id<SpriteActions> actions;
@property(weak) SpriteView *partner;
@property BOOL hiddenForBreak;
@end

@implementation SpriteView {
    PetFrame _pose;
    NSImage *_effect;
}

- (void)showFrame:(PetFrame)pose {
    if (pose.desk && pose.row >= PET_SNACK && !self.supportsBreaks) {
        pose.row = PET_WORK;
        pose.col = pet_work_col(&motion);
    }
    int index = pet_effect(&motion);
    NSImage *effect = index >= 0 && (NSUInteger)index < _effects.count ? _effects[index] : nil;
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
    if (_pictures.count) return _pictures[pet_picture_index(_pose, (int)_pictures.count)];
    // The matching idle column also handles a change to a shorter sheet
    // between two ticks, before the next hover hit test.
    NSUInteger index = _pose.row * PET_COLS + _pose.col;
    return index < _frames.count ? _frames[index] : _frames[_pose.col];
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
    return dest;
}

- (BOOL)overPet:(NSPoint)p {
    if (!NSPointInRect(p, self.bounds)) return NO;
    if (_pose.left) p.x = self.bounds.size.width - p.x;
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
- (NSString *)accessibilityHelp { return @"Click to pet, drag to move, or hold to open the action wheel."; }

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
    if (_hiddenForBreak || ![self overPet:[self convertPoint:event.locationInWindow fromView:nil]]) return;
    NSPoint point = [self.window convertPointToScreen:event.locationInWindow];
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
    if (_pose.left) {
        [NSGraphicsContext saveGraphicsState];
        CGContextRef ctx = NSGraphicsContext.currentContext.CGContext;
        CGContextTranslateCTM(ctx, self.bounds.size.width, 0);
        CGContextScaleCTM(ctx, -1, 1);
    }
    if (_pose.bed) [_bed drawInRect:self.bounds];
    [self.currentImage drawInRect:self.imageRect fromRect:NSZeroRect
                       operation:NSCompositingOperationSourceOver fraction:1];
    [self.deskOverlay drawInRect:self.bounds];
    if (_pose.left) [NSGraphicsContext restoreGraphicsState];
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

static NSArray<NSImage *> *wheelTiles(NSURL *url, int row) {
    if (!url || row < 0 || row >= WHEEL_ROWS) return nil;
    CGImageSourceRef source = CGImageSourceCreateWithURL((__bridge CFURLRef)url, NULL);
    if (!source) return nil;
    CGImageRef atlas = CGImageSourceCreateImageAtIndex(source, 0, NULL);
    CFRelease(source);
    if (!atlas) return nil;
    const int side = WHEEL_SIZE * 2;
    CGImageRef strip = NULL;
    if (CGImageGetWidth(atlas) == WHEEL_COLS * side && CGImageGetHeight(atlas) == WHEEL_ROWS * side)
        strip = CGImageCreateWithImageInRect(atlas, CGRectMake(0, row * side, WHEEL_COLS * side, side));
    CGImageRelease(atlas);
    if (!strip) return nil;
    NSArray *tiles = spriteCells(strip, side, side);
    CGImageRelease(strip);
    return tiles;
}

static NSArray<NSImage *> *readFrames(NSURL *url) {
    return readSprites(url, 0);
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
    NSMenu *_sizes;
    NSWindow *_editor;
    SpriteView *_sprite;
    NSStatusItem *_status;
    MisoUpdates *_updates;
    NSMutableArray<NSMenuItem *> *_presets;
    NSMutableArray<Companion *> *_companions;
    NSMenuItem *_companionsItem, *_edgeItem, *_clicksItem;
    NSMenuItem *_pauseItem, *_sleepItem, *_workItem, *_breakItem;
    NSTimer *_timer;
    double _lastTick, _scale, _groupTime;
    BOOL _edge, _paused, _ignoreClicks;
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
    [menu addItem:[self item:@"Recent Screenshots…" action:@selector(recentScreenshots:)]];
    _clicksItem = [self item:@"Ignore Pet Clicks" action:@selector(toggleClicks:)];
    [menu addItem:_clicksItem];
    [menu addItem:NSMenuItem.separatorItem];
    [self addModeItems:menu];
    _edgeItem = [self item:@"Stay Along Bottom Edge" action:@selector(toggleEdge:)];
    [menu addItem:_edgeItem];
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
    _pauseItem = [self item:@"Pause Chasing" action:@selector(pause:)];
    _sleepItem = [self item:@"Sleep Mode" action:@selector(toggleSleep:)];
    _workItem = [self item:@"Working Mode" action:@selector(toggleWork:)];
    _breakItem = [self item:@"Take a Break Together" action:@selector(takeBreak:)];
    _breakItem.hidden = YES;
    [menu addItem:_pauseItem];
    [menu addItem:_sleepItem];
    [menu addItem:_workItem];
    [menu addItem:_breakItem];
    [self bindModes:menu to:_sprite];
}

// A menu item carries the pet that opened it. The menu bar always targets
// the main view, even when a companion's wheel has just been dismissed.
- (void)bindModes:(NSMenu *)menu to:(SpriteView *)sprite {
    for (NSMenuItem *item in menu.itemArray) {
        if (item.action == @selector(toggleSleep:))
            item.title = sprite->motion.sleeping ? @"Wake Up" : @"Sleep Mode";
        else if (item.action == @selector(toggleWork:))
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
    view.frames = readFrames(url);
    if (!view.frames) return NO;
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

- (void)performWheelAction:(int)action forSprite:(SpriteView *)sprite {
    NSMenu *menu = nil;
    if (![self hasSprite:sprite]) action = -1;
    switch (action) {
        case WHEEL_WORK:
        case WHEEL_SLEEP: [self changeMode:action forSprite:sprite]; break;
        case WHEEL_SHOTS: showShots(); break;
        case WHEEL_MORE: menu = [self controlsFor:sprite]; break;
        case WHEEL_QUIT: _wheel = nil; [NSApp terminate:self]; return;
        case WHEEL_PETS: menu = [self companionMenu]; break;
        case WHEEL_EXTRA:
            if (sprite.canTakeBreak) [self changeMode:action forSprite:sprite];
            else menu = [_sizes copy];
            break;
    }
    [menu popUpMenuPositioningItem:nil atLocation:NSEvent.mouseLocation inView:nil];
    _wheel = nil;
    [self refresh];
}

- (void)openWheelFor:(SpriteView *)sprite {
    if (_wheel || _editor || NSApp.modalWindow || ![self hasSprite:sprite]) return;
    [_timer invalidate];
    NSPoint mouse = NSEvent.mouseLocation;
    int row = wheel_tile(sprite->motion.working, sprite->motion.sleeping, sprite.canTakeBreak);
    NSURL *url = [NSBundle.mainBundle URLForResource:@"wheel" withExtension:@"png"];
    _wheel = [[ActionWheel alloc] initAt:mouse tiles:wheelTiles(url, row)];
    if (!_wheel) { [self performWheelAction:WHEEL_MORE forSprite:sprite]; return; }
    _updates.deferred = YES;
    _panel.ignoresMouseEvents = YES;
    for (Companion *pet in _companions) pet.panel.ignoresMouseEvents = YES;
    __weak Miso *owner = self;
    [_wheel present:^(int action) { [owner performWheelAction:action forSprite:sprite]; }];
}

- (void)toggleClicks:(NSMenuItem *)sender {
    _ignoreClicks = !_ignoreClicks;
    if (_ignoreClicks) [self cancelPresses];
    _clicksItem.state = _ignoreClicks;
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
    if (action == WHEEL_WORK) pet_work(pet, !pet->working);
    else if (action == WHEEL_SLEEP) pet_sleep(pet, !pet->sleeping);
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
    NSArray *frames = readFrames(url);
    if (!frames) return NO;
    _sprite.frames = frames;
    _sprite.pictures = nil;
    _sprite.needsDisplay = YES;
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
    _sprite.frames = nil;
    _sprite.needsDisplay = YES;
    [self selectMain:nil];
}

- (void)displayFrame:(PetFrame)frame {
    [_sprite showFrame:frame];
    BOOL showBreak = _sprite.canTakeBreak;
    if (_breakItem.hidden == showBreak) _breakItem.hidden = !showBreak;
}

- (void)step:(SpriteView *)sprite slot:(int)slot group:(const PetGroup *)group
       mouse:(NSPoint)mouse work:(NSRect)work dt:(double)dt {
    Pet *pet = &sprite->motion;
    NSWindow *panel = sprite.window;
    BOOL hover = !_ignoreClicks && [sprite hoveredAt:mouse];
    // Negate Y for the shared top-down coordinate system, including displays above the main one.
    PetFrame frame = pet_group_tick(group, slot, _groupTime, dt, mouse.x, -mouse.y,
        work.origin.x, -NSMaxY(work), work.size.width, work.size.height,
        _scale, _edge, _paused, sprite.pictures.count == 1, hover);
    // Gaze follows the actual pointer even when hovering holds the pet still.
    BOOL tracking = sprite.frames.count >= PET_COLS * PET_TRACKING_ROWS && !sprite.pictures.count;
    frame = pet_look(pet, frame, dt, mouse.x, -mouse.y, _scale, _paused, tracking);
    frame = pet_reaction_frame(pet, frame, (int)sprite.frames.count / PET_COLS);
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
    for (int slot = 0; slot < group.count; ++slot) {
        group.skip_aim[slot] = _ignoreClicks || views[slot].hiddenForBreak;
        group.partners[slot] = views[slot].partnerMotion;
    }
    for (int slot = 0; slot < group.count; ++slot) {
        first[slot] = !group.pets[slot]->started;
        [self step:views[slot] slot:slot group:&group mouse:mouse work:work dt:dt];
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
        moving |= !hide && view->motion.moving;
    }
    return moving;
}

- (void)tick:(NSTimer *)timer {
    NSPoint mouse = NSEvent.mouseLocation;
    double now = NSProcessInfo.processInfo.systemUptime, dt = now - _lastTick;
    _lastTick = now;
    // A stationary hold generates no mouse-dragged events. Poll it on
    // the animation clock, including when chasing is paused.
    SpriteView *pressed = _sprite->motion.touch.state == PET_NONE ? nil : _sprite;
    BOOL reacting = _sprite->motion.touch.remaining > 0;
    for (Companion *pet in _companions) {
        SpriteView *view = pet.view;
        if (view->motion.touch.state != PET_NONE) pressed = view;
        reacting |= view->motion.touch.remaining > 0;
    }
    if (pressed) {
        [pressed checkHoldAt:mouse time:now down:(NSEvent.pressedMouseButtons & 1) != 0];
        if (_wheel) return;
    }
    BOOL moving = [self advanceGroupAt:mouse work:workAreaAt(mouse) dt:dt];
    if (!_paused || !_ignoreClicks || reacting) {
        double interval = pressed || (!_paused && moving) ? 1.0 / 60 : 1.0 / 24;
        _timer = [NSTimer scheduledTimerWithTimeInterval:interval target:self
                                selector:@selector(tick:) userInfo:nil repeats:NO];
    }
}

- (void)applicationDidFinishLaunching:(NSNotification *)note {
    _scale = 1;
    _sprite = [[SpriteView alloc] initWithFrame:NSMakeRect(0, 0, PET_WIDTH, PET_HEIGHT)];
    _sprite.actions = self;
    _sprite.bed = [[NSImage alloc] initWithContentsOfURL:[NSBundle.mainBundle URLForResource:@"bed" withExtension:@"png"]];
    _sprite.workStrip = readSprites([NSBundle.mainBundle URLForResource:@"work" withExtension:@"png"], 1);
    _sprite.effects = readSprites([NSBundle.mainBundle URLForResource:@"affection" withExtension:@"png"], PET_EFFECT_ROWS);
    [self makeMenu];
    // Optional one-launch preset, matched by menu title. No file paths or
    // picture choices are persisted to preferences.
    NSString *requested = [NSUserDefaults.standardUserDefaults stringForKey:@"MisoPet"];
    NSMenuItem *active = _presets.firstObject;
    for (NSMenuItem *item in _presets) {
        if ([item.title isEqualToString:requested]) active = item;
    }
    _sprite.frames = readFrames(active.representedObject);
    if (!_sprite.frames && active != _presets.firstObject) {
        active = _presets.firstObject;
        _sprite.frames = readFrames(active.representedObject);
    }
    active.state = NSControlStateValueOn;
    if (!_sprite.frames) {
        NSLog(@"Miso could not load its bundled sprite sheet.");
        [NSApp terminate:nil];
        return;
    }
    NSDictionary *args = [NSUserDefaults.standardUserDefaults volatileDomainForName:NSArgumentDomain];
    for (NSMenuItem *item in _presets) {
        if ([item.title isEqual:args[@"MisoCompanion"]]) {
            [self addCompanion:item.representedObject];
            break;
        }
    }
    _companionsItem.submenu = [self companionMenu];
    _panel = petPanel(_sprite);
    _lastTick = NSProcessInfo.processInfo.systemUptime;
    [self tick:nil];
    // Establish the pointer display and initial position before picking a corner.
    if ([args[@"MisoWorking"] boolValue]) [self toggleWork:_workItem];
    if ([args[@"MisoCompanionWorking"] boolValue] && _companions.count)
        [self changeMode:WHEEL_WORK forSprite:_companions.firstObject.view];
    [_panel orderFrontRegardless];
    [_updates start];
}

- (void)applicationWillTerminate:(NSNotification *)note {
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
