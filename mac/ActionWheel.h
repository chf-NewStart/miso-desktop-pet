#pragma once
#import <AppKit/AppKit.h>
#include "../wheel.h"

// Menu bar actions still use the shared WHEEL_* values. The Mac wheel has
// seven equal wedges clockwise from the top, independent of the PNG atlas.
enum { WheelFocus = 100, WheelStash, WheelNote, WheelAwake, WheelQuiet, WheelFriends, WheelRace };
enum { WheelCount = WheelRace - WheelFocus + 1, WheelOutside = -2, WheelClose = -1, WheelRadius = 142, WheelHub = 43 };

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

static NSPoint wheelAnchor(int action) {
    CGFloat angle = (action - WheelFocus) * 2 * M_PI / WheelCount;
    return NSMakePoint(WHEEL_SIZE/2 + 94*sin(angle), WHEEL_SIZE/2 + 94*cos(angle));
}

// Draw the checkered flag on macOS 11 too, where there is no system symbol.
static NSImage *wheelFlag(void) {
    return [NSImage imageWithSize:NSMakeSize(26, 26) flipped:NO drawingHandler:^BOOL(__unused NSRect rect) {
        [NSColor.blackColor setFill];
        [[NSBezierPath bezierPathWithRoundedRect:NSMakeRect(1, 0, 2.6, 26) xRadius:1.3 yRadius:1.3] fill];
        for (int y = 0; y < 3; ++y)
            for (int x = y % 2; x < 4; x += 2)
                NSRectFill(NSMakeRect(4 + 5*x, 9 + 5*y, 5, 5));
        return YES;
    }];
}

// Native buttons give each wedge and the hub a VoiceOver Press action.
// The panel handles mouse input so the entire painted wedge remains active.
@interface WheelButton : NSButton
@property(nonatomic) NSColor *ink;
@end

@implementation WheelButton
- (BOOL)isFlipped { return NO; }
- (void)drawRect:(NSRect)dirty {
    NSPoint p = NSMakePoint(NSMidX(self.bounds), NSMidY(self.bounds));
    NSColor *ink = self.isHighlighted ? wheelColor(0xfffbf1) : self.ink;
    BOOL close = self.tag == WheelClose;
    NSImage *icon = self.image;
    if (self.tag != WheelRace) {
        CGFloat points = (close ? 17 : 23) + (self.isHighlighted ? 1.5 : 0);
        NSImageSymbolConfiguration *config = [NSImageSymbolConfiguration configurationWithPointSize:points
                                                                                           weight:NSFontWeightSemibold];
        icon = [icon imageWithSymbolConfiguration:config];
    }
    NSSize size = icon.size;
    NSRect box = NSMakeRect(p.x - size.width/2, p.y + 9 - size.height/2, size.width, size.height);
    CGContextRef context = NSGraphicsContext.currentContext.CGContext;
    CGContextBeginTransparencyLayer(context, NULL);
    [icon drawInRect:box];
    [ink setFill];
    NSRectFillUsingOperation(box, NSCompositingOperationSourceIn);
    CGContextEndTransparencyLayer(context);

    NSFont *font = [NSFont systemFontOfSize:close ? 12 : 13.5 weight:NSFontWeightBold];
    NSFontDescriptor *rounded = [font.fontDescriptor fontDescriptorWithDesign:NSFontDescriptorSystemDesignRounded];
    NSDictionary *attributes = @{NSFontAttributeName:[NSFont fontWithDescriptor:rounded size:font.pointSize] ?: font,
                                 NSForegroundColorAttributeName:ink};
    NSString *text = self.title;
    NSSize label = [text sizeWithAttributes:attributes];
    [text drawAtPoint:NSMakePoint(round(p.x - label.width/2), round(p.y - 15 - label.height/2))
       withAttributes:attributes];
}
@end

static const unsigned wheelInks[WheelCount] = {
    0x8b421f, 0x764f12, 0x345f37, 0x1f5d59, 0x364e80, 0x773867, 0x222d45
};

@interface WheelFace : NSView
@property(nonatomic) BOOL focus, awake;
@property(nonatomic) int highlight;
@property(nonatomic, readonly) NSArray<WheelButton *> *buttons;
- (int)actionAt:(NSPoint)local;
- (NSString *)titleForAction:(int)action;
@end

@implementation WheelFace
- (instancetype)initWithFrame:(NSRect)frame {
    self = [super initWithFrame:frame];
    if (!self) return nil;
    NSMutableArray *buttons = [NSMutableArray array];
    NSArray *symbols = @[@"timer", @"tray.full.fill", @"square.and.pencil", @"sun.max.fill",
                         @"bell.slash.fill", @"person.2.fill"];
    for (int i = 0; i <= WheelCount; ++i) {
        BOOL close = i == WheelCount;
        int action = close ? WheelClose : WheelFocus+i;
        NSPoint p = close ? NSMakePoint(WHEEL_SIZE/2, WHEEL_SIZE/2) : wheelAnchor(action);
        WheelButton *button = [[WheelButton alloc] initWithFrame:NSMakeRect(round(p.x)-32, round(p.y)-27, 64, 54)];
        button.tag = action;
        button.bordered = NO;
        button.ink = wheelColor(close ? 0x61423a : wheelInks[i]);
        button.title = [self titleForAction:action];
        button.image = action == WheelRace ? wheelFlag() :
            [NSImage imageWithSystemSymbolName:close ? @"xmark" : symbols[i] accessibilityDescription:nil];
        button.accessibilityElement = YES;
        button.accessibilityRole = NSAccessibilityButtonRole;
        button.accessibilityLabel = button.title;
        if (action == WheelRace) {
            button.toolTip = @"Open Beat Sprint in your browser (R)";
            button.accessibilityHelp = button.toolTip;
        }
        [self addSubview:button];
        [buttons addObject:button];
    }
    _buttons = [buttons copy];
    return self;
}

- (void)setFocus:(BOOL)focus {
    if (_focus == focus) return;
    _focus = focus;
    WheelButton *button = _buttons.firstObject;
    button.title = button.accessibilityLabel = [self titleForAction:WheelFocus];
    button.image = [NSImage imageWithSystemSymbolName:focus ? @"stop.circle.fill" : @"timer"
                            accessibilityDescription:nil];
}

- (void)setAwake:(BOOL)awake {
    if (_awake == awake) return;
    _awake = awake;
    WheelButton *button = _buttons[WheelAwake-WheelFocus];
    button.title = button.accessibilityLabel = [self titleForAction:WheelAwake];
    button.image = [NSImage imageWithSystemSymbolName:awake ? @"power" : @"sun.max.fill"
                            accessibilityDescription:nil];
}

- (int)actionAt:(NSPoint)local {
    double dx = local.x - WHEEL_SIZE/2, dy = local.y - WHEEL_SIZE/2;
    double r = hypot(dx, dy);
    if (r > WheelRadius) return WheelOutside;
    if (r <= WheelHub) return WheelClose;
    int index = (int)floor(atan2(dx, dy) * WheelCount / (2*M_PI) + .5);
    return WheelFocus + (index + WheelCount) % WheelCount;
}

- (NSString *)titleForAction:(int)action {
    switch (action) {
        case WheelFocus: return _focus ? @"Stop" : @"Focus";
        case WheelStash: return @"Stash";
        case WheelNote: return @"Note";
        case WheelAwake: return _awake ? @"Turn Off" : @"Awake";
        case WheelQuiet: return @"Quiet";
        case WheelFriends: return @"Friends";
        case WheelRace: return @"Race";
        default: return @"Close";
    }
}

- (void)setHighlight:(int)value {
    if (value == _highlight) return;
    _highlight = value;
    for (WheelButton *button in _buttons) button.highlighted = value == button.tag;
    self.needsDisplay = YES;
    self.accessibilityLabel = value == WheelOutside ? @"Pet actions" : [self titleForAction:value];
}

- (void)drawRect:(NSRect)dirty {
    const unsigned fills[] = {0xffdbbb, 0xffedb2, 0xd5ebcc, 0xbfe6df, 0xd2e3fb, 0xf2d9ef, 0xffd64d};
    const CGFloat half = 180.0 / WheelCount;
    NSColor *cream = wheelColor(0xfffbf1), *cocoa = wheelColor(0x61423a);
    NSPoint center = NSMakePoint(WHEEL_SIZE/2, WHEEL_SIZE/2);
    NSBezierPath *rim = [NSBezierPath bezierPathWithOvalInRect:NSInsetRect(self.bounds, 8, 8)];
    [cream setFill];
    [rim fill];
    [cocoa setStroke];
    rim.lineWidth = 2.25;
    [rim stroke];
    for (int i = 0; i < WheelCount; ++i) {
        int action = WheelFocus + i;
        CGFloat angle = 90 - i * 2 * half;
        BOOL over = _highlight == action;
        NSBezierPath *sector = [NSBezierPath bezierPath];
        [sector appendBezierPathWithArcWithCenter:center radius:137 startAngle:angle-half endAngle:angle+half];
        [sector appendBezierPathWithArcWithCenter:center radius:WheelHub+2
                                       startAngle:angle+half endAngle:angle-half clockwise:YES];
        [sector closePath];
        NSColor *ink = wheelColor(wheelInks[i]);
        [(over ? ink : wheelColor(fills[i])) setFill];
        [sector fill];
        [cream setStroke];
        sector.lineWidth = 3;
        sector.lineJoinStyle = NSLineJoinStyleRound;
        [sector stroke];
    }
    NSBezierPath *hub = [NSBezierPath bezierPathWithOvalInRect:NSInsetRect(self.bounds, 109, 109)];
    BOOL close = _highlight == WheelClose;
    [(close ? cocoa : cream) setFill];
    [hub fill];
    [cocoa setStroke];
    hub.lineWidth = 1.6;
    [hub stroke];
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
    for (WheelButton *button in _face.buttons) {
        button.target = self;
        button.action = @selector(chooseAction:);
    }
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
- (void)chooseAction:(NSButton *)sender { [self dismiss:(int)sender.tag]; }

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
            if (!(event.modifierFlags & (NSEventModifierFlagCommand | NSEventModifierFlagControl |
                                         NSEventModifierFlagOption))) {
                if ([event.charactersIgnoringModifiers.lowercaseString isEqual:@"r"]) {
                    [self dismiss:WheelRace];
                    return;
                }
                if (event.keyCode == 48) {
                    _face.highlight = _face.highlight == WheelRace ? WheelClose : WheelRace;
                    return;
                }
            }
            if (event.keyCode == 36 || event.keyCode == 49) {
                [self dismiss:_face.highlight >= WheelFocus ? _face.highlight : -1];
                return;
            }
            if (event.keyCode >= 123 && event.keyCode <= 126) {
                int step = event.keyCode == 123 || event.keyCode == 126 ? -1 : 1;
                int hot = _face.highlight;
                _face.highlight = hot < WheelFocus ? WheelFocus
                    : WheelFocus + (hot-WheelFocus+step+WheelCount)%WheelCount;
                return;
            }
            break;
        default: break;
    }
    [super sendEvent:event];
}
@end
