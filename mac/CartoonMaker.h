#pragma once
#import <Vision/Vision.h>
#import <WebKit/WebKit.h>

static NSURL *petsFolder(void) {
    NSURL *support = [NSFileManager.defaultManager URLsForDirectory:NSApplicationSupportDirectory
                                                         inDomains:NSUserDomainMask].firstObject;
    return [support URLByAppendingPathComponent:@"Miso/Pets" isDirectory:YES];
}

static int spriteRows(CGImageSourceRef source) {
    if (!source || CGImageSourceGetCount(source) != 1) return 0;
    NSString *type = (__bridge NSString *)CGImageSourceGetType(source);
    if (![type isEqual:UTTypePNG.identifier]) return 0;
    NSDictionary *props = CFBridgingRelease(CGImageSourceCopyPropertiesAtIndex(source, 0, NULL));
    int width = [props[(id)kCGImagePropertyPixelWidth] intValue];
    int height = [props[(id)kCGImagePropertyPixelHeight] intValue];
    if (width != PET_WIDTH * 2 * PET_COLS || height % (PET_HEIGHT * 2)) return 0;
    return height / (PET_HEIGHT * 2);
}

static BOOL isPetSheet(CGImageSourceRef source) {
    int rows = spriteRows(source);
    return rows == PET_ROWS || rows == PET_TRACKING_ROWS || rows == PET_WORK_ROWS ||
           rows == PET_SOCIAL_ROWS || rows == PET_GREETING_ROWS;
}

// Vision's origin is bottom left. The editor uses normalized top-left coordinates.
static NSDictionary *largestFace(CGImageRef image) {
    VNDetectFaceRectanglesRequest *request = [VNDetectFaceRectanglesRequest new];
    VNImageRequestHandler *handler = [[VNImageRequestHandler alloc] initWithCGImage:image options:@{}];
    if (![handler performRequests:@[request] error:nil]) return nil;
    CGRect best = CGRectZero;
    for (VNFaceObservation *face in request.results) {
        CGRect box = CGRectIntersection(face.boundingBox, CGRectMake(0, 0, 1, 1));
        if (box.size.width * box.size.height > best.size.width * best.size.height) best = box;
    }
    if (CGRectIsEmpty(best)) return nil;
    return @{@"x": @(best.origin.x), @"y": @(1 - CGRectGetMaxY(best)),
             @"w": @(best.size.width), @"h": @(best.size.height)};
}

static NSArray<UTType *> *makerPhotoTypes(void) {
    return @[UTTypeJPEG, UTTypePNG, UTTypeHEIC, UTTypeHEIF];
}

// ImageIO can report a complete thumbnail from a truncated JPEG or PNG.
// Check for the end marker without rejecting photos with appended metadata.
static BOOL makerHasImageEnd(NSData *bytes, NSString *type) {
    NSData *marker = nil;
    if ([type isEqual:UTTypeJPEG.identifier]) marker = [NSData dataWithBytes:"\xff\xd9" length:2];
    if ([type isEqual:UTTypePNG.identifier]) marker = [NSData dataWithBytes:"IEND\xae\x42\x60\x82" length:8];
    return !marker || [bytes rangeOfData:marker options:NSDataSearchBackwards
                                   range:NSMakeRange(0, bytes.length)].location != NSNotFound;
}

// Only a downsampled, re-encoded image and optional face bounds reach the page.
static NSDictionary *makerPhoto(NSURL *url) {
    if (!url.isFileURL) return nil;
    NSNumber *local = nil;
    [url getResourceValue:&local forKey:NSURLVolumeIsLocalKey error:nil];
    struct stat info;
    if (!local.boolValue || lstat(url.fileSystemRepresentation, &info) ||
        !S_ISREG(info.st_mode) || (info.st_flags & SF_DATALESS)) return nil;
    NSData *bytes = [NSData dataWithContentsOfURL:url options:NSDataReadingMappedIfSafe error:nil];
    if (!bytes.length) return nil;
    CGImageSourceRef source = CGImageSourceCreateWithData((__bridge CFDataRef)bytes, NULL);
    if (!source) return nil;
    NSString *type = (__bridge NSString *)CGImageSourceGetType(source);
    if (!type || ![makerPhotoTypes() containsObject:[UTType typeWithIdentifier:type]] ||
        !makerHasImageEnd(bytes, type)) {
        CFRelease(source);
        return nil;
    }
    NSDictionary *options = @{
        (id)kCGImageSourceCreateThumbnailFromImageAlways: @YES,
        (id)kCGImageSourceCreateThumbnailWithTransform: @YES,
        (id)kCGImageSourceThumbnailMaxPixelSize: @1600
    };
    size_t index = CGImageSourceGetPrimaryImageIndex(source);
    CGImageRef image = index < CGImageSourceGetCount(source) ?
        CGImageSourceCreateThumbnailAtIndex(source, index, (__bridge CFDictionaryRef)options) : NULL;
    BOOL valid = image && CGImageSourceGetStatusAtIndex(source, index) == kCGImageStatusComplete;
    CFRelease(source);
    if (!valid) {
        if (image) CGImageRelease(image);
        return nil;
    }
    NSMutableData *data = [NSMutableData data];
    CGImageDestinationRef output = CGImageDestinationCreateWithData((__bridge CFMutableDataRef)data,
                                  (__bridge CFStringRef)UTTypePNG.identifier, 1, NULL);
    NSDictionary *result = nil;
    if (output) {
        CGImageDestinationAddImage(output, image, NULL);
        if (CGImageDestinationFinalize(output)) {
            NSString *uri = [@"data:image/png;base64," stringByAppendingString:[data base64EncodedStringWithOptions:0]];
            result = @{@"uri": uri, @"face": largestFace(image) ?: NSNull.null};
        }
        CFRelease(output);
    }
    CGImageRelease(image);
    return result;
}

// Publish a complete private file without replacing an existing pet.
static NSString *saveCartoon(NSDictionary *message, NSURL *folder, NSURL **saved) {
    NSString *name = message[@"name"], *png = message[@"png"];
    if (![name isKindOfClass:NSString.class]) return @"Give your cartoon a name.";
    name = [[name stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet]
            precomposedStringWithCanonicalMapping];
    if ([name.pathExtension.lowercaseString isEqual:@"png"]) name = name.stringByDeletingPathExtension;
    NSMutableCharacterSet *invalid = NSCharacterSet.controlCharacterSet.mutableCopy;
    [invalid addCharactersInString:@"/:\\"];
    if (!name.length || name.length > 64 || [name hasPrefix:@"."] ||
        [name rangeOfCharacterFromSet:invalid].location != NSNotFound)
        return @"Choose a name of up to 64 characters without slashes, colons or a leading dot.";
    if ([name caseInsensitiveCompare:@"Miso the Cat"] == NSOrderedSame ||
        [name caseInsensitiveCompare:@"Maple the Bear"] == NSOrderedSame)
        return @"That name is taken. Try another name.";
    NSString *prefix = @"data:image/png;base64,";
    NSString *badImage = @"The cartoon image is incomplete. Please try again.";
    // Even an incompressible 5120 × 2304 RGBA sheet fits in 64 MiB of base64.
    if (![png isKindOfClass:NSString.class] || png.length > 64 * 1024 * 1024 || ![png hasPrefix:prefix])
        return badImage;
    NSData *data = [[NSData alloc] initWithBase64EncodedString:[png substringFromIndex:prefix.length] options:0];
    if (!data.length) return badImage;
    CGImageSourceRef source = CGImageSourceCreateWithData((__bridge CFDataRef)data, NULL);
    if (!source) return badImage;
    CGImageRef image = isPetSheet(source) ? CGImageSourceCreateImageAtIndex(source, 0,
        (__bridge CFDictionaryRef)@{(id)kCGImageSourceShouldCacheImmediately: @YES}) : NULL;
    BOOL valid = image && CGImageSourceGetStatusAtIndex(source, 0) == kCGImageStatusComplete;
    if (image) CGImageRelease(image);
    CFRelease(source);
    if (!valid) return badImage;

    NSFileManager *fm = NSFileManager.defaultManager;
    NSString *cannotSave = @"Couldn’t save your cartoon in Miso’s Pets folder. Check the folder permissions and free space.";
    if (!folder.isFileURL || ![fm createDirectoryAtURL:folder withIntermediateDirectories:YES
            attributes:@{NSFilePosixPermissions: @0700} error:nil]) return cannotSave;
    NSURL *url = [folder URLByAppendingPathComponent:[name stringByAppendingPathExtension:@"png"] isDirectory:NO];
    NSURL *temp = [folder URLByAppendingPathComponent:[@"." stringByAppendingString:NSUUID.UUID.UUIDString]];
    if (![fm createFileAtPath:temp.path contents:data attributes:@{NSFilePosixPermissions: @0600}])
        return cannotSave;
    NSError *error;
    if (![fm moveItemAtURL:temp toURL:url error:&error]) {
        [fm removeItemAtURL:temp error:nil];
        return error.code == NSFileWriteFileExistsError ? @"That name is taken. Try another name." : cannotSave;
    }
    *saved = url;
    return nil;
}

// WKUserContentController owns the bridge. Keep the view and its window weak.
@interface MisoCartoonBridge : NSObject <WKScriptMessageHandler, WKNavigationDelegate, NSWindowDelegate>
@property(weak) WKWebView *view;
@property(strong) NSURL *entry;
@property(copy) void (^completion)(NSURL *);
@end

@implementation MisoCartoonBridge {
    BOOL _busy;
    NSURL *_saved;
}

- (void)fail:(NSString *)message {
    _busy = NO;
    [_view callAsyncJavaScript:@"window.misoError(message)" arguments:@{@"message": message}
                       inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
}

// Decode the next file only after WebKit has finished with the previous
// image. Keep ImageIO and Vision off the UI thread, one thumbnail at a time.
- (void)readPhotos:(NSArray<NSURL *> *)urls index:(NSUInteger)index skipped:(NSUInteger)skipped {
    if (![_view.URL isEqual:_entry]) return;
    if (index == urls.count) {
        _busy = NO;
        [_view callAsyncJavaScript:@"window.misoPhotosDone(skipped)" arguments:@{@"skipped": @(skipped)}
                           inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
        return;
    }
    __weak MisoCartoonBridge *weakSelf = self;
    dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED, 0), ^{
        @autoreleasepool {
            NSDictionary *args = makerPhoto(urls[index]);
            dispatch_async(dispatch_get_main_queue(), ^{
                MisoCartoonBridge *bridge = weakSelf;
                if (![bridge.view.URL isEqual:bridge.entry]) return;
                if (!args) {
                    [bridge readPhotos:urls index:index + 1 skipped:skipped + 1];
                    return;
                }
                [bridge.view callAsyncJavaScript:@"return await window.misoPhoto(uri, face)" arguments:args
                    inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id result, NSError *error) {
                        BOOL accepted = !error && [@YES isEqual:result];
                        [weakSelf readPhotos:urls index:index + 1 skipped:skipped + !accepted];
                    }];
            });
        }
    });
}

- (void)pickPhotos:(NSNumber *)remaining {
    const NSUInteger maximum = 6;
    if (remaining && (![remaining isKindOfClass:NSNumber.class] || remaining.integerValue < 1 ||
        remaining.integerValue > (NSInteger)maximum || remaining.doubleValue != remaining.integerValue)) {
        [self fail:@"Use up to six photos for one cartoon. Remove a photo to add another."];
        return;
    }
    NSUInteger limit = remaining ? remaining.unsignedIntegerValue : maximum;
    NSString *message = limit == 1 ? @"Choose one photo for this cartoon." :
        [NSString stringWithFormat:@"Choose up to %lu photos for this cartoon.", limit];
    NSOpenPanel *picker = NSOpenPanel.openPanel;
    picker.allowedContentTypes = makerPhotoTypes();
    picker.allowsMultipleSelection = limit > 1;
    picker.prompt = limit == 1 ? @"Choose Photo" : @"Choose Photos";
    picker.message = message;
    __weak MisoCartoonBridge *weakSelf = self;
    [picker beginSheetModalForWindow:_view.window completionHandler:^(NSModalResponse choice) {
        if (choice != NSModalResponseOK) { [weakSelf fail:@""]; return; }
        if (picker.URLs.count > limit) { [weakSelf fail:message]; return; }
        [weakSelf readPhotos:picker.URLs index:0 skipped:0];
    }];
}

- (void)userContentController:(WKUserContentController *)controller didReceiveScriptMessage:(WKScriptMessage *)message {
    if (_busy || message.webView != _view || !message.frameInfo.isMainFrame ||
        ![_view.URL isEqual:_entry] || ![message.body isKindOfClass:NSDictionary.class]) return;
    NSDictionary *body = message.body;
    _busy = YES;
    if ([body[@"action"] isEqual:@"photo"]) {
        [self pickPhotos:body[@"remaining"]];
    } else if ([body[@"action"] isEqual:@"save"]) {
        NSURL *saved;
        NSString *error = saveCartoon(body, petsFolder(), &saved);
        if (error) { [self fail:error]; return; }
        _saved = saved;
        [_view.window close];
    } else {
        [self fail:@"Unrecognized request."];
    }
}

// The page's restrictive CSP covers subresources. Only its original local
// document may navigate or send native commands, never a frame or new window.
- (void)webView:(WKWebView *)webView decidePolicyForNavigationAction:(WKNavigationAction *)action
        decisionHandler:(void (^)(WKNavigationActionPolicy))decide {
    BOOL allowed = action.targetFrame.isMainFrame && [action.request.URL isEqual:_entry];
    decide(allowed ? WKNavigationActionPolicyAllow : WKNavigationActionPolicyCancel);
}

- (void)windowWillClose:(NSNotification *)note {
    void (^finish)(NSURL *) = _completion;
    NSURL *saved = _saved;
    WKWebView *view = _view;
    _view = nil;
    [view stopLoading];
    view.navigationDelegate = nil;
    view.window.delegate = nil;
    [view.configuration.userContentController removeScriptMessageHandlerForName:@"miso"];
    finish(saved);
}
@end

// Menu-bar apps have no standard Edit or Window menu to route shortcuts.
@interface MisoMakerWindow : NSWindow
@end
@implementation MisoMakerWindow
- (BOOL)performKeyEquivalent:(NSEvent *)event {
    if ((event.modifierFlags & NSEventModifierFlagDeviceIndependentFlagsMask) == NSEventModifierFlagCommand) {
        NSString *key = event.charactersIgnoringModifiers;
        if ([key isEqual:@"w"]) { [self performClose:nil]; return YES; }
        NSString *action = @{@"a": @"selectAll:", @"x": @"cut:", @"c": @"copy:", @"v": @"paste:"}[key];
        if (action && [NSApp sendAction:NSSelectorFromString(action) to:nil from:self]) return YES;
    }
    return [super performKeyEquivalent:event];
}
@end

static NSWindow *cartoonWindow(NSURL *entry, void (^completion)(NSURL *)) {
    MisoCartoonBridge *bridge = [MisoCartoonBridge new];
    bridge.entry = entry;
    bridge.completion = completion;
    WKWebViewConfiguration *config = [WKWebViewConfiguration new];
    config.websiteDataStore = WKWebsiteDataStore.nonPersistentDataStore;
    config.preferences.javaScriptCanOpenWindowsAutomatically = NO;
    [config.userContentController addScriptMessageHandler:bridge name:@"miso"];

    NSSize screen = NSScreen.mainScreen.visibleFrame.size;
    NSRect rect = NSMakeRect(0, 0, MIN(1040, screen.width - 32), MIN(740, screen.height - 56));
    NSWindow *window = [[MisoMakerWindow alloc] initWithContentRect:rect
        styleMask:NSWindowStyleMaskTitled | NSWindowStyleMaskClosable |
                  NSWindowStyleMaskMiniaturizable | NSWindowStyleMaskResizable
        backing:NSBackingStoreBuffered defer:NO];
    window.title = @"Make a Cartoon";
    window.releasedWhenClosed = NO;
    window.restorable = NO;
    window.contentMinSize = NSMakeSize(660, 460);
    window.delegate = bridge;
    WKWebView *web = [[WKWebView alloc] initWithFrame:rect configuration:config];
    bridge.view = web;
    web.navigationDelegate = bridge;
    window.contentView = web;
    [window center];
    [web loadFileURL:entry allowingReadAccessToURL:entry.URLByDeletingLastPathComponent];
    return window;
}
