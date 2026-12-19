#import <AppKit/AppKit.h>
#include "../wheel.h"

static NSRect workAreaAt(NSPoint point) {
    for (NSScreen *screen in NSScreen.screens) {
        if (NSPointInRect(point, screen.frame)) return screen.visibleFrame;
    }
    return NSScreen.mainScreen.visibleFrame;
}

static NSRect wheelRect(NSPoint point, NSRect work) {
    CGFloat x = MIN(round(point.x - WHEEL_SIZE / 2), NSMaxX(work) - WHEEL_SIZE);
    CGFloat y = MIN(round(point.y - WHEEL_SIZE / 2), NSMaxY(work) - WHEEL_SIZE);
    return NSMakeRect(MAX(NSMinX(work), x), MAX(NSMinY(work), y), WHEEL_SIZE, WHEEL_SIZE);
}

static int wheelAction(NSPoint local) {
    return wheel_hit(local.x, WHEEL_SIZE - local.y);
}

// A nonactivating panel can receive Escape without bringing Miso to the
// foreground or requesting permission to monitor other apps' keyboards.
@interface ActionWheel : NSPanel
- (instancetype)initAt:(NSPoint)point tiles:(NSArray<NSImage *> *)tiles;
- (void)present:(void (^)(int))completion;
- (void)dismiss:(int)action;
@end

@implementation ActionWheel {
    NSArray<NSImage *> *_tiles;
    NSImageView *_face;
    id _globalClick, _localClick;
    void (^_completion)(int);
}

- (instancetype)initAt:(NSPoint)point tiles:(NSArray<NSImage *> *)tiles {
    if (tiles.count != WHEEL_COLS) return nil;
    self = [super initWithContentRect:wheelRect(point, workAreaAt(point))
        styleMask:NSWindowStyleMaskBorderless | NSWindowStyleMaskNonactivatingPanel
        backing:NSBackingStoreBuffered defer:NO];
    if (!self) return nil;
    self.opaque = NO;
    self.backgroundColor = NSColor.clearColor;
    self.hasShadow = NO;
    self.hidesOnDeactivate = NO;
    self.animationBehavior = NSWindowAnimationBehaviorNone;
    self.level = NSFloatingWindowLevel + 1;
    self.collectionBehavior = NSWindowCollectionBehaviorCanJoinAllSpaces |
        NSWindowCollectionBehaviorFullScreenAuxiliary | NSWindowCollectionBehaviorIgnoresCycle;
    _tiles = tiles;
    _face = [[NSImageView alloc] initWithFrame:self.contentView.bounds];
    _face.imageScaling = NSImageScaleAxesIndependently;
    _face.accessibilityLabel = @"Pet options";
    self.contentView = _face;
    [_face addTrackingArea:[[NSTrackingArea alloc] initWithRect:NSZeroRect
        options:NSTrackingInVisibleRect | NSTrackingActiveAlways | NSTrackingMouseMoved |
                NSTrackingMouseEnteredAndExited owner:self userInfo:nil]];
    _face.image = _tiles[wheelAction([self convertPointFromScreen:point]) + 1];
    return self;
}

- (BOOL)canBecomeKeyWindow { return YES; }
- (BOOL)canBecomeMainWindow { return NO; }

- (void)present:(void (^)(int))completion {
    _completion = [completion copy];
    __weak ActionWheel *wheel = self;
    NSEventMask clicks = NSEventMaskLeftMouseDown | NSEventMaskRightMouseDown | NSEventMaskOtherMouseDown;
    _globalClick = [NSEvent addGlobalMonitorForEventsMatchingMask:clicks handler:^(__unused NSEvent *event) {
        [wheel dismiss:-1];
    }];
    _localClick = [NSEvent addLocalMonitorForEventsMatchingMask:clicks handler:^NSEvent *(NSEvent *event) {
        if (event.window != wheel) [wheel dismiss:-1];
        return event;
    }];
    [self makeKeyAndOrderFront:nil];
}

- (void)dismiss:(int)action {
    if (!_completion) return;
    void (^done)(int) = _completion;
    _completion = nil;
    if (_globalClick) [NSEvent removeMonitor:_globalClick];
    if (_localClick) [NSEvent removeMonitor:_localClick];
    [self orderOut:nil];
    // Finish dispatching the click before presenting any native popup menu.
    dispatch_async(dispatch_get_main_queue(), ^{ done(action); });
}

- (void)resignKeyWindow {
    [super resignKeyWindow];
    [self dismiss:-1];
}

- (void)mouseEntered:(NSEvent *)event { [self mouseMoved:event]; }
- (void)mouseExited:(NSEvent *)event { _face.image = _tiles[0]; }
- (void)mouseMoved:(NSEvent *)event {
    _face.image = _tiles[wheelAction(event.locationInWindow) + 1];
}

- (void)sendEvent:(NSEvent *)event {
    switch (event.type) {
        // Lifting the finger that opened the wheel must never choose a
        // sector, especially when screen edges shift the wheel's center.
        case NSEventTypeLeftMouseUp: return;
        case NSEventTypeLeftMouseDown: [self dismiss:wheelAction(event.locationInWindow)]; return;
        case NSEventTypeRightMouseDown: [self dismiss:WHEEL_MORE]; return;
        case NSEventTypeOtherMouseDown: [self dismiss:-1]; return;
        case NSEventTypeKeyDown:
            if (event.keyCode == 53) { [self dismiss:-1]; return; } // Escape
            break;
        default: break;
    }
    [super sendEvent:event];
}
@end
