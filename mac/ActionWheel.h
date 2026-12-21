#pragma once
#import <AppKit/AppKit.h>
#include "../wheel.h"

// Menu bar actions still use the shared WHEEL_* values. The Mac wheel has
// its own six actions, clockwise from the top, independent of the PNG atlas.
enum { WheelFocus = 100, WheelStash, WheelNote, WheelAwake, WheelQuiet, WheelFriends };
enum { WheelOutside = -2, WheelClose = -1, WheelRadius = 142, WheelHub = 43 };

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

static NSColor *wheelColor(unsigned rgb) {
    return [NSColor colorWithSRGBRed:(rgb >> 16)/255.0 green:((rgb >> 8) & 255)/255.0
                               blue:(rgb & 255)/255.0 alpha:1];
}

@interface WheelFace : NSView
@property(nonatomic) BOOL focus, awake;
@property(nonatomic) int highlight;
- (int)actionAt:(NSPoint)local;
- (NSString *)titleForAction:(int)action;
@end

@implementation WheelFace
- (int)actionAt:(NSPoint)local {
    double dx = local.x - WHEEL_SIZE/2, dy = local.y - WHEEL_SIZE/2;
    double r = hypot(dx, dy);
    if (r > WheelRadius) return WheelOutside;
    if (r <= WheelHub) return WheelClose;
    return WheelFocus + ((int)floor(atan2(dx, dy) * 3 / M_PI + .5) + 6) % 6;
}

- (NSString *)titleForAction:(int)action {
    switch (action) {
        case WheelFocus: return _focus ? @"Stop" : @"Focus";
        case WheelStash: return @"Stash";
        case WheelNote: return @"Note";
        case WheelAwake: return _awake ? @"Turn Off" : @"Awake";
        case WheelQuiet: return @"Quiet";
        case WheelFriends: return @"Friends";
        default: return @"Close";
    }
}

- (void)setHighlight:(int)value {
    if (value == _highlight) return;
    _highlight = value;
    self.needsDisplay = YES;
    self.accessibilityLabel = value == WheelOutside ? @"Pet actions" : [self titleForAction:value];
}

- (void)label:(int)action center:(NSPoint)p color:(NSColor *)ink {
    NSArray *symbols = @[_focus ? @"stop.circle.fill" : @"timer", @"tray.full.fill", @"square.and.pencil",
                         _awake ? @"power" : @"sun.max.fill", @"bell.slash.fill", @"person.2.fill"];
    NSString *name = action == WheelClose ? @"xmark" : symbols[action-WheelFocus];
    NSImage *icon = [NSImage imageWithSystemSymbolName:name accessibilityDescription:nil];
    CGFloat pointSize = (action == WheelClose ? 17 : 23) + (action == _highlight ? 1.5 : 0);
    NSImageSymbolConfiguration *config = [NSImageSymbolConfiguration configurationWithPointSize:pointSize
                                                                                       weight:NSFontWeightSemibold];
    icon = [icon imageWithSymbolConfiguration:config];
    NSSize size = icon.size;
    NSRect box = NSMakeRect(p.x - size.width/2, p.y + 9 - size.height/2, size.width, size.height);
    CGContextRef context = NSGraphicsContext.currentContext.CGContext;
    CGContextBeginTransparencyLayer(context, NULL);
    [icon drawInRect:box];
    [ink setFill];
    NSRectFillUsingOperation(box, NSCompositingOperationSourceIn);
    CGContextEndTransparencyLayer(context);

    NSFont *font = [NSFont systemFontOfSize:action == WheelClose ? 12 : 13.5 weight:NSFontWeightBold];
    NSFontDescriptor *rounded = [font.fontDescriptor fontDescriptorWithDesign:NSFontDescriptorSystemDesignRounded];
    NSDictionary *attributes = @{NSFontAttributeName:[NSFont fontWithDescriptor:rounded size:font.pointSize] ?: font,
                                 NSForegroundColorAttributeName:ink};
    NSString *text = [self titleForAction:action];
    NSSize label = [text sizeWithAttributes:attributes];
    [text drawAtPoint:NSMakePoint(round(p.x - label.width/2), round(p.y - 15 - label.height/2))
       withAttributes:attributes];
}

- (void)drawRect:(NSRect)dirty {
    const unsigned fills[] = {0xffdbbb, 0xffedb2, 0xd5ebcc, 0xbfe6df, 0xd2e3fb, 0xf2d9ef};
    const unsigned inks[] = {0x8b421f, 0x764f12, 0x345f37, 0x1f5d59, 0x364e80, 0x773867};
    NSColor *cream = wheelColor(0xfffbf1), *cocoa = wheelColor(0x61423a);
    NSPoint center = NSMakePoint(WHEEL_SIZE/2, WHEEL_SIZE/2);
    NSBezierPath *rim = [NSBezierPath bezierPathWithOvalInRect:NSInsetRect(self.bounds, 8, 8)];
    [cream setFill];
    [rim fill];
    [cocoa setStroke];
    rim.lineWidth = 2.25;
    [rim stroke];
    for (int i = 0; i < 6; ++i) {
        int action = WheelFocus + i;
        CGFloat angle = 90 - i * 60;
        BOOL over = _highlight == action;
        NSBezierPath *sector = [NSBezierPath bezierPath];
        [sector appendBezierPathWithArcWithCenter:center radius:137 startAngle:angle-30 endAngle:angle+30];
        [sector appendBezierPathWithArcWithCenter:center radius:WheelHub+2
                                       startAngle:angle+30 endAngle:angle-30 clockwise:YES];
        [sector closePath];
        NSColor *ink = wheelColor(inks[i]);
        [(over ? ink : wheelColor(fills[i])) setFill];
        [sector fill];
        [cream setStroke];
        sector.lineWidth = 3;
        sector.lineJoinStyle = NSLineJoinStyleRound;
        [sector stroke];
        CGFloat a = angle * M_PI / 180;
        NSPoint anchor = NSMakePoint(center.x + 93*cos(a), center.y + 93*sin(a));
        [self label:action center:anchor color:over ? cream : ink];
    }
    NSBezierPath *hub = [NSBezierPath bezierPathWithOvalInRect:NSInsetRect(self.bounds, 109, 109)];
    BOOL close = _highlight == WheelClose;
    [(close ? cocoa : cream) setFill];
    [hub fill];
    [cocoa setStroke];
    hub.lineWidth = 1.6;
    [hub stroke];
    [self label:WheelClose center:center color:close ? cream : cocoa];
}
@end

// The originating pet owns the ongoing mouse sequence. Watch local drag and
// lift events across windows, translating every location through screen space.
@interface ActionWheel : NSPanel
- (instancetype)initAt:(NSPoint)point focus:(BOOL)focus awake:(BOOL)awake;
- (void)present:(void (^)(int))completion;
- (void)dismiss:(int)action;
@end

@implementation ActionWheel {
    WheelFace *_face;
    NSPoint _origin;
    BOOL _opening, _dragged, _pressed;
    id _globalClick, _localClick;
    void (^_completion)(int);
}

- (instancetype)initAt:(NSPoint)point focus:(BOOL)focus awake:(BOOL)awake {
    self = [super initWithContentRect:wheelRect(point, workAreaAt(point))
        styleMask:NSWindowStyleMaskBorderless | NSWindowStyleMaskNonactivatingPanel
        backing:NSBackingStoreBuffered defer:NO];
    if (!self) return nil;
    self.opaque = NO;
    self.backgroundColor = NSColor.clearColor;
    self.hasShadow = YES;
    self.hidesOnDeactivate = NO;
    self.animationBehavior = NSWindowAnimationBehaviorNone;
    self.level = NSFloatingWindowLevel + 1;
    self.collectionBehavior = NSWindowCollectionBehaviorCanJoinAllSpaces |
        NSWindowCollectionBehaviorFullScreenAuxiliary | NSWindowCollectionBehaviorIgnoresCycle;
    self.acceptsMouseMovedEvents = YES;
    _origin = point;
    _opening = YES;
    _face = [[WheelFace alloc] initWithFrame:self.contentView.bounds];
    _face.focus = focus;
    _face.awake = awake;
    _face.highlight = WheelOutside;
    self.contentView = _face;
    [_face addTrackingArea:[[NSTrackingArea alloc] initWithRect:NSZeroRect
        options:NSTrackingInVisibleRect | NSTrackingActiveAlways | NSTrackingMouseMoved |
                NSTrackingMouseEnteredAndExited owner:self userInfo:nil]];
    return self;
}

- (BOOL)canBecomeKeyWindow { return YES; }
- (BOOL)canBecomeMainWindow { return NO; }

- (void)pointer:(NSEventType)type atScreen:(NSPoint)screen {
    int hit = [_face actionAt:[self convertPointFromScreen:screen]];
    if (type == NSEventTypeLeftMouseDown) {
        _opening = NO;
        _pressed = YES;
        if (hit == WheelOutside) { [self dismiss:-1]; return; }
    } else if (_opening) {
        // Compare with the original press, not the possibly clamped hub.
        if (hypot(screen.x - _origin.x, screen.y - _origin.y) >= 6) _dragged = YES;
        if (type == NSEventTypeLeftMouseUp) {
            _opening = NO;
            if (!_dragged) { _face.highlight = WheelOutside; return; }
        }
    } else if (!_pressed) return;
    _face.highlight = hit;
    if (type == NSEventTypeLeftMouseUp) {
        _pressed = NO;
        [self dismiss:hit >= WheelFocus ? hit : -1];
    }
}

- (BOOL)routeMouse:(NSEvent *)event {
    if (event.type == NSEventTypeLeftMouseDragged || event.type == NSEventTypeLeftMouseUp ||
        (event.type == NSEventTypeLeftMouseDown && event.window == self)) {
        NSPoint screen = event.window ? [event.window convertPointToScreen:event.locationInWindow]
                                      : event.locationInWindow;
        [self pointer:event.type atScreen:screen];
        return YES;
    }
    [self dismiss:-1];
    return event.window == self;
}

- (void)present:(void (^)(int))completion {
    _completion = [completion copy];
    __weak ActionWheel *wheel = self;
    NSEventMask clicks = NSEventMaskLeftMouseDown | NSEventMaskRightMouseDown | NSEventMaskOtherMouseDown;
    NSEventMask tracking = NSEventMaskLeftMouseDragged | NSEventMaskLeftMouseUp;
    _globalClick = [NSEvent addGlobalMonitorForEventsMatchingMask:clicks | tracking handler:^(NSEvent *event) {
        if (event.type == NSEventTypeLeftMouseDragged || event.type == NSEventTypeLeftMouseUp)
            [wheel pointer:event.type atScreen:NSEvent.mouseLocation];
        else [wheel dismiss:-1];
    }];
    _localClick = [NSEvent addLocalMonitorForEventsMatchingMask:clicks | tracking handler:^NSEvent *(NSEvent *event) {
        return [wheel routeMouse:event] ? nil : event;
    }];
    [self makeKeyAndOrderFront:nil];
}

- (void)dismiss:(int)action {
    if (!_completion) return;
    void (^done)(int) = _completion;
    _completion = nil;
    if (_globalClick) [NSEvent removeMonitor:_globalClick];
    if (_localClick) [NSEvent removeMonitor:_localClick];
    _globalClick = _localClick = nil;
    [self orderOut:nil];
    dispatch_async(dispatch_get_main_queue(), ^{ done(action); });
}

- (void)resignKeyWindow {
    [super resignKeyWindow];
    [self dismiss:-1];
}

- (void)mouseEntered:(NSEvent *)event { [self mouseMoved:event]; }
- (void)mouseExited:(NSEvent *)event { _face.highlight = WheelOutside; }
- (void)mouseMoved:(NSEvent *)event {
    _face.highlight = [_face actionAt:event.locationInWindow];
}

- (void)sendEvent:(NSEvent *)event {
    switch (event.type) {
        case NSEventTypeLeftMouseDown: case NSEventTypeLeftMouseDragged: case NSEventTypeLeftMouseUp:
        case NSEventTypeRightMouseDown: case NSEventTypeOtherMouseDown:
            [self routeMouse:event];
            return;
        case NSEventTypeKeyDown:
            if (event.keyCode == 53) { [self dismiss:-1]; return; }
            if (event.keyCode == 36 || event.keyCode == 49) {
                [self dismiss:_face.highlight >= WheelFocus ? _face.highlight : -1];
                return;
            }
            if (event.keyCode >= 123 && event.keyCode <= 126) {
                int step = event.keyCode == 123 || event.keyCode == 126 ? -1 : 1;
                int hot = _face.highlight;
                _face.highlight = hot < WheelFocus ? WheelFocus : WheelFocus + (hot-WheelFocus+step+6)%6;
                return;
            }
            break;
        default: break;
    }
    [super sendEvent:event];
}
@end
