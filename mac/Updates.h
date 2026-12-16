#pragma once
#import <AppKit/AppKit.h>

static NSString *const MisoLatestRelease = @"https://api.github.com/repos/chf-NewStart/miso-desktop-pet/releases/latest";
static NSString *const MisoUpdateTime = @"MisoLastUpdateCheck";
static NSString *const MisoChecksOff = @"MisoDisableUpdateChecks";
static const NSTimeInterval MisoDay = 24 * 60 * 60;

// Only canonical vX.Y.Z tags can be appended to the fixed GitHub URL.
static NSURL *misoReleaseURL(NSString *tag) {
    if (![tag isKindOfClass:NSString.class] || ![tag hasPrefix:@"v"] || tag.length > 30) return nil;
    NSArray *parts = [[tag substringFromIndex:1] componentsSeparatedByString:@"."];
    if (parts.count != 3) return nil;
    for (NSString *s in parts) {
        if (!s.length || s.length > 9 || (s.length > 1 && [s hasPrefix:@"0"])) return nil;
        for (NSUInteger i = 0; i < s.length; ++i) {
            unichar ch = [s characterAtIndex:i];
            if (ch < '0' || ch > '9') return nil;
        }
    }
    return [NSURL URLWithString:[@"https://github.com/chf-NewStart/miso-desktop-pet/releases/tag/"
                                  stringByAppendingString:tag]];
}

// Distinguish a successful check with no Mac update from missing or bad data.
static NSString *misoMacUpdate(NSData *data, NSString *installed, BOOL *checked) {
    *checked = NO;
    if (!data.length || data.length > 2 * 1024 * 1024 || !installed.length) return nil;
    NSDictionary *release = [NSJSONSerialization JSONObjectWithData:data options:0 error:nil];
    if (![release isKindOfClass:NSDictionary.class] ||
        ![release[@"assets"] isKindOfClass:NSArray.class] ||
        ![release[@"tag_name"] isKindOfClass:NSString.class]) return nil;
    *checked = YES;
    NSString *tag = release[@"tag_name"];
    NSString *current = [@"v" stringByAppendingString:installed];
    if (![release[@"draft"] isEqual:@NO] || ![release[@"prerelease"] isEqual:@NO] ||
        !misoReleaseURL(tag) || !misoReleaseURL(current) ||
        [tag compare:current options:NSNumericSearch] != NSOrderedDescending) return nil;
    for (NSDictionary *asset in release[@"assets"]) {
        if ([asset isKindOfClass:NSDictionary.class] && [asset[@"name"] isEqual:@"Miso-Mac.zip"] &&
            [asset[@"state"] isEqual:@"uploaded"]) return tag;
    }
    return nil;
}

static NSTimeInterval misoCheckDelay(NSDate *last, NSDate *now) {
    if (![last isKindOfClass:NSDate.class]) return 0;
    NSTimeInterval age = [now timeIntervalSinceDate:last];
    return age < 0 ? 0 : MAX(0, MisoDay - age);
}

@interface MisoUpdates : NSObject <NSURLSessionTaskDelegate, NSMenuItemValidation>
@property(nonatomic) BOOL deferred;
- (instancetype)initWithMenu:(NSMenu *)menu button:(NSStatusBarButton *)button;
- (void)start;
- (void)stop;
@end

@implementation MisoUpdates {
    NSMenuItem *_automatic;
    __weak NSStatusBarButton *_button;
    NSURLSession *_session;
    NSTimer *_timer, *_feedback;
    NSPanel *_notice;
    NSString *_tag;
}

- (instancetype)initWithMenu:(NSMenu *)menu button:(NSStatusBarButton *)button {
    self = [super init];
    if (!self) return nil;
    _button = button;
    [menu addItemWithTitle:@"Check for Updates…" action:@selector(checkNow:) keyEquivalent:@""].target = self;
    _automatic = [menu addItemWithTitle:@"Automatically Check for Updates"
                                  action:@selector(toggleChecks:) keyEquivalent:@""];
    _automatic.target = self;
    _automatic.state = ![NSUserDefaults.standardUserDefaults boolForKey:MisoChecksOff];
    return self;
}

- (BOOL)validateMenuItem:(NSMenuItem *)item {
    return item.action == @selector(toggleChecks:) || !_session;
}

- (void)checkNow:(NSMenuItem *)sender { [self check:YES]; }

- (void)toggleChecks:(NSMenuItem *)sender {
    _automatic.state = !_automatic.state;
    [NSUserDefaults.standardUserDefaults setBool:!_automatic.state forKey:MisoChecksOff];
    if (_automatic.state) [self start];
    else [self stop];
}

- (void)start {
    NSDate *last = [NSUserDefaults.standardUserDefaults objectForKey:MisoUpdateTime];
    [self schedule:misoCheckDelay(last, NSDate.date)];
}

- (void)schedule:(NSTimeInterval)delay {
    [_timer invalidate];
    if (!_automatic.state || _session) return;
    if (!delay) { [self check:NO]; return; }
    __weak MisoUpdates *owner = self;
    _timer = [NSTimer scheduledTimerWithTimeInterval:delay repeats:NO block:^(__unused NSTimer *timer) {
        [owner check:NO];
    }];
}

- (void)stop {
    [_timer invalidate];
    [_feedback invalidate];
    [_session invalidateAndCancel];
    _session = nil;
    _button.title = @"";
    [self later:nil];
}

// Release metadata only. No persistent cache, cookies, credentials, profile
// identifiers or redirects. The app never fetches the ZIP itself.
- (void)check:(BOOL)manual {
    if (_session) return;
    if (manual) {
        [_feedback invalidate];
        _button.title = @" Checking…";
    }
    NSURLSessionConfiguration *config = NSURLSessionConfiguration.ephemeralSessionConfiguration;
    config.URLCache = nil;
    config.HTTPCookieStorage = nil;
    config.URLCredentialStorage = nil;
    config.HTTPShouldSetCookies = NO;
    config.timeoutIntervalForRequest = 12;
    config.timeoutIntervalForResource = 20;
    NSURLSession *session = [NSURLSession sessionWithConfiguration:config delegate:self
                                                    delegateQueue:NSOperationQueue.mainQueue];
    _session = session;
    NSMutableURLRequest *request = [NSMutableURLRequest requestWithURL:[NSURL URLWithString:MisoLatestRelease]];
    [request setValue:@"Miso-Desktop-Pet" forHTTPHeaderField:@"User-Agent"];
    [request setValue:@"application/vnd.github+json" forHTTPHeaderField:@"Accept"];
    [[session dataTaskWithRequest:request completionHandler:^(NSData *data, NSURLResponse *response, NSError *error) {
        [session finishTasksAndInvalidate];
        if (self->_session != session) return;
        self->_session = nil;
        BOOL checked = NO;
        NSString *tag = nil;
        if (!error && [response isKindOfClass:NSHTTPURLResponse.class] &&
            ((NSHTTPURLResponse *)response).statusCode == 200 && [response.URL isEqual:request.URL]) {
            NSString *version = [NSBundle.mainBundle objectForInfoDictionaryKey:@"CFBundleShortVersionString"];
            tag = misoMacUpdate(data, version, &checked);
        }
        if (checked) [NSUserDefaults.standardUserDefaults setObject:NSDate.date forKey:MisoUpdateTime];
        [self schedule:MisoDay];
        if (manual) [self feedback:tag ? @"" : checked ? @" Up to date" : @" Check failed"];
        if (tag) [self announce:tag];
    }] resume];
}

- (void)URLSession:(NSURLSession *)session task:(NSURLSessionTask *)task
    willPerformHTTPRedirection:(NSHTTPURLResponse *)response newRequest:(NSURLRequest *)request
    completionHandler:(void (^)(NSURLRequest *))completion {
    completion(nil);
}

- (void)feedback:(NSString *)text {
    _button.title = text;
    __weak NSStatusBarButton *button = _button;
    _feedback = [NSTimer scheduledTimerWithTimeInterval:6 repeats:NO block:^(__unused NSTimer *timer) {
        button.title = @"";
    }];
}

- (void)setDeferred:(BOOL)deferred {
    if (_deferred == deferred) return;
    _deferred = deferred;
    if (deferred) [_notice orderOut:nil];
    else [_notice orderFrontRegardless];
}

// A modeless panel leaves the current application and the pet timer alone.
- (void)announce:(NSString *)tag {
    [self later:nil];
    _tag = tag;
    _notice = [[NSPanel alloc] initWithContentRect:NSMakeRect(0, 0, 332, 100)
        styleMask:NSWindowStyleMaskTitled | NSWindowStyleMaskNonactivatingPanel
        backing:NSBackingStoreBuffered defer:NO];
    _notice.title = [NSString stringWithFormat:@"Miso %@ is available", tag];
    _notice.hidesOnDeactivate = NO;
    _notice.becomesKeyOnlyIfNeeded = YES;
    _notice.level = NSFloatingWindowLevel;
    NSTextField *note = [NSTextField wrappingLabelWithString:
        @"See what’s new on GitHub and choose when to install the update."];
    note.frame = NSMakeRect(18, 50, 296, 36);
    [_notice.contentView addSubview:note];
    NSButton *later = [NSButton buttonWithTitle:@"Later" target:self action:@selector(later:)];
    NSButton *view = [NSButton buttonWithTitle:@"View Release" target:self action:@selector(viewRelease:)];
    later.frame = NSMakeRect(120, 12, 78, 30);
    view.frame = NSMakeRect(198, 12, 120, 30);
    [_notice.contentView addSubview:later];
    [_notice.contentView addSubview:view];
    NSRect area = NSScreen.mainScreen.visibleFrame;
    [_notice setFrameTopLeftPoint:NSMakePoint(NSMaxX(area) - NSWidth(_notice.frame) - 16, NSMaxY(area) - 16)];
    if (!_deferred) [_notice orderFrontRegardless];
}

- (void)later:(id)sender {
    [_notice orderOut:nil];
    _notice = nil;
    _tag = nil;
}

- (void)viewRelease:(id)sender {
    NSURL *url = misoReleaseURL(_tag);
    [self later:nil];
    if (url) [NSWorkspace.sharedWorkspace openURL:url];
}
@end
