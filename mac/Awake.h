#pragma once
#import <AppKit/AppKit.h>
#import <IOKit/ps/IOPowerSources.h>
#import <IOKit/ps/IOPSKeys.h>

// Use the battery's own capacity units. A plugged-in Mac at low charge
// may still keep the display on. The threshold is strictly below 15%.
static BOOL misoLowBattery(NSDictionary *source) {
    if (![source[@kIOPSTypeKey] isEqual:@kIOPSInternalBatteryType] ||
        ![source[@kIOPSPowerSourceStateKey] isEqual:@kIOPSBatteryPowerValue] ||
        [source[@kIOPSIsPresentKey] isEqual:@NO]) return NO;
    NSNumber *charge = source[@kIOPSCurrentCapacityKey], *full = source[@kIOPSMaxCapacityKey];
    return charge && full.doubleValue > 0 && charge.doubleValue >= 0 &&
           charge.doubleValue * 100 < full.doubleValue * 15;
}

@interface MisoAwake : NSObject
@property(readonly) BOOL active;
@property(copy) void (^changed)(void);
- (BOOL)startHours:(NSInteger)hours;
- (void)stop;
@end

@interface MisoAwake ()
- (void)checkBattery;
@end

static void misoPowerChanged(void *context) {
    MisoAwake *awake = (__bridge MisoAwake *)context;
    [awake checkBattery];
}

@implementation MisoAwake {
    id<NSObject> _activity;
    CFRunLoopSourceRef _power;
    NSTimer *_deadline, *_poll;
}

- (BOOL)active { return _activity != nil; }

- (BOOL)lowBattery {
    CFTypeRef snapshot = IOPSCopyPowerSourcesInfo();
    if (!snapshot) return NO;
    NSArray *sources = CFBridgingRelease(IOPSCopyPowerSourcesList(snapshot));
    BOOL low = NO;
    for (id source in sources) {
        NSDictionary *info = (__bridge NSDictionary *)IOPSGetPowerSourceDescription(snapshot, (__bridge CFTypeRef)source);
        if (misoLowBattery(info)) { low = YES; break; }
    }
    CFRelease(snapshot);
    return low;
}

- (void)checkBattery {
    if (self.active && self.lowBattery) [self stop];
}

- (void)watchPower {
    _power = IOPSNotificationCreateRunLoopSource(misoPowerChanged, (__bridge void *)self);
    if (_power) {
        CFRunLoopAddSource(CFRunLoopGetMain(), _power, kCFRunLoopCommonModes);
    } else {
        // A failed notification registration must not disable the cutoff.
        __weak MisoAwake *weak = self;
        _poll = [NSTimer timerWithTimeInterval:30 repeats:YES block:^(__unused NSTimer *timer) {
            [weak checkBattery];
        }];
        [NSRunLoop.mainRunLoop addTimer:_poll forMode:NSRunLoopCommonModes];
    }
}

- (id<NSObject>)beginAwake {
    return [NSProcessInfo.processInfo beginActivityWithOptions:
        NSActivityIdleDisplaySleepDisabled | NSActivityIdleSystemSleepDisabled
        reason:@"Miso Awake keeps the display and Mac awake until stopped"];
}

- (void)endAwake:(id<NSObject>)token {
    [NSProcessInfo.processInfo endActivity:token];
}

- (void)releaseSession {
    [_deadline invalidate];
    [_poll invalidate];
    _deadline = _poll = nil;
    if (_power) {
        CFRunLoopSourceInvalidate(_power);
        CFRelease(_power);
        _power = NULL;
    }
    if (_activity) {
        [self endAwake:_activity];
        _activity = nil;
    }
    [NSNotificationCenter.defaultCenter removeObserver:self name:NSApplicationWillTerminateNotification object:nil];
}

- (BOOL)startHours:(NSInteger)hours {
    if (hours < 0 || hours > 2) return NO;
    if (self.lowBattery) { [self stop]; return NO; }
    BOOL restarting = self.active;
    if (restarting) [self releaseSession];
    _activity = [self beginAwake];
    if (!_activity) {
        if (restarting && _changed) _changed();
        return NO;
    }
    [self watchPower];
    [NSNotificationCenter.defaultCenter addObserver:self selector:@selector(willQuit:)
        name:NSApplicationWillTerminateNotification object:nil];
    if (hours) {
        __weak MisoAwake *weak = self;
        _deadline = [NSTimer timerWithTimeInterval:hours * 3600 repeats:NO block:^(__unused NSTimer *timer) {
            [weak stop];
        }];
        [NSRunLoop.mainRunLoop addTimer:_deadline forMode:NSRunLoopCommonModes];
    }
    if (_changed) _changed();
    return YES;
}

- (void)stop {
    if (!self.active) return;
    [self releaseSession];
    if (_changed) _changed();
}
- (void)willQuit:(NSNotification *)note { [self stop]; }
- (void)dealloc { [self releaseSession]; }
@end
