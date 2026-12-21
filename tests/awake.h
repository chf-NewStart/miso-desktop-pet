// Exercise token lifetime and timeout handling without making a power assertion.
@interface OfflineAwake : MisoAwake
@property BOOL low;
@property int starts, ends;
@end
@implementation OfflineAwake
- (BOOL)lowBattery { return self.low; }
- (void)watchPower {}
- (id<NSObject>)beginAwake { ++_starts; return [NSObject new]; }
- (void)endAwake:(id<NSObject>)token { assert(token); ++_ends; }
@end

static void checkAwake(void) {
    NSMutableDictionary *source = [@{@kIOPSTypeKey: @kIOPSInternalBatteryType,
        @kIOPSPowerSourceStateKey: @kIOPSBatteryPowerValue,
        @kIOPSMaxCapacityKey: @4000, @kIOPSCurrentCapacityKey: @600} mutableCopy];
    assert(!misoLowBattery(source));
    source[@kIOPSCurrentCapacityKey] = @599;
    assert(misoLowBattery(source));
    source[@kIOPSPowerSourceStateKey] = @kIOPSACPowerValue;
    assert(!misoLowBattery(source));
    source[@kIOPSPowerSourceStateKey] = @kIOPSBatteryPowerValue;
    source[@kIOPSIsPresentKey] = @NO;
    assert(!misoLowBattery(source));
    [source removeObjectForKey:@kIOPSIsPresentKey];
    source[@kIOPSMaxCapacityKey] = @0;
    assert(!misoLowBattery(source) && !misoLowBattery(nil));

    OfflineAwake *awake = [OfflineAwake new];
    __block int changes = 0;
    awake.changed = ^{ ++changes; };
    awake.low = YES;
    assert(![awake startHours:0] && !awake.active && !awake.starts && !changes);
    awake.low = NO;
    assert(![awake startHours:-1] && ![awake startHours:3]);
    assert([awake startHours:1] && awake.active && changes == 1);
    NSTimer *first = [awake valueForKey:@"deadline"];
    assert(first.valid && fabs(first.fireDate.timeIntervalSinceNow - 3600) < 5);
    assert([awake startHours:2] && !first.valid && awake.ends == 1);
    NSTimer *second = [awake valueForKey:@"deadline"];
    assert(second.valid && fabs(second.fireDate.timeIntervalSinceNow - 7200) < 5);
    [second fire];
    assert(!awake.active && !second.valid && awake.ends == 2);
    assert([awake startHours:0] && ![awake valueForKey:@"deadline"]);
    [awake checkBattery];
    assert(awake.active);
    awake.low = YES;
    [awake checkBattery];
    assert(!awake.active && awake.ends == 3);
    [awake stop];
    assert(awake.ends == 3 && changes == 5);
    awake.low = NO;
    assert([awake startHours:0]);
    [awake willQuit:nil];
    assert(!awake.active && awake.ends == awake.starts && changes == 7);
}
