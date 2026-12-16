#pragma once
#import <AppKit/AppKit.h>
#import <ImageIO/ImageIO.h>
#include <sys/stat.h>
#include <sys/xattr.h>

// Recheck on selection in case the file was evicted while the menu was open.
static BOOL localScreenshot(NSURL *url) {
    struct stat info;
    if (lstat(url.fileSystemRepresentation, &info) || !S_ISREG(info.st_mode) ||
        (info.st_flags & SF_DATALESS)) return NO;
    NSString *status = nil;
    [url getResourceValue:&status forKey:NSURLUbiquitousItemDownloadingStatusKey error:nil];
    return ![status isEqual:NSURLUbiquitousItemDownloadingStatusNotDownloaded];
}

@interface MisoScreenshotItem : NSMenuItem
@end

@implementation MisoScreenshotItem
+ (instancetype)item:(NSString *)title url:(NSURL *)url {
    MisoScreenshotItem *item = [[self alloc] initWithTitle:title action:@selector(openShot:) keyEquivalent:@""];
    item.representedObject = url;
    item.target = item;
    return item;
}

- (void)openShot:(id)sender {
    NSURL *url = self.representedObject;
    if (url.hasDirectoryPath || localScreenshot(url)) [NSWorkspace.sharedWorkspace openURL:url];
}
@end

static BOOL screenshotName(NSURL *url, NSArray<NSString *> *names) {
    // The metadata marker also covers renamed captures and other localizations.
    if (getxattr(url.fileSystemRepresentation, "com.apple.metadata:kMDItemIsScreenCapture",
                 NULL, 0, 0, XATTR_NOFOLLOW) > 0) return YES;
    NSString *stem = url.lastPathComponent.stringByDeletingPathExtension;
    for (NSString *name in names) {
        if (!name.length) continue;
        NSRange prefix = [stem rangeOfString:name options:NSAnchoredSearch | NSCaseInsensitiveSearch];
        if (prefix.location != 0) continue;
        NSString *suffix = [stem substringFromIndex:NSMaxRange(prefix)];
        if (!suffix.length || [suffix rangeOfString:@"^[\\s_-]*(?:\\(?\\d+\\)?$|\\d{1,4}[-.年]\\d{1,2}[-.月]\\d{1,4})"
                                             options:NSRegularExpressionSearch].location == 0) return YES;
    }
    return NO;
}

static NSImage *screenshotThumbnail(NSURL *url) {
    CGImageSourceRef source = CGImageSourceCreateWithURL((__bridge CFURLRef)url, NULL);
    if (!source) return nil;
    NSDictionary *options = @{
        (id)kCGImageSourceCreateThumbnailFromImageAlways: @YES,
        (id)kCGImageSourceCreateThumbnailWithTransform: @YES,
        (id)kCGImageSourceThumbnailMaxPixelSize: @112
    };
    CGImageRef thumb = CGImageSourceCreateThumbnailAtIndex(source, 0, (__bridge CFDictionaryRef)options);
    CFRelease(source);
    if (!thumb) return nil;
    CGFloat w = CGImageGetWidth(thumb), h = CGImageGetHeight(thumb), fit = MIN(56 / w, 36 / h);
    NSImage *image = [[NSImage alloc] initWithCGImage:thumb size:NSMakeSize(w * fit, h * fit)];
    CGImageRelease(thumb);
    return image;
}

// Only the click handler calls this. Inspect the configured folder's top level.
static NSMenu *screenshotsInFolder(NSURL *folder, NSString *customName) {
    NSMenu *menu = [[NSMenu alloc] initWithTitle:@"Recent Screenshots"];
    NSArray *names = @[customName ?: @"", @"Screenshot", @"Screen Shot", @"截屏", @"屏幕快照",
                       @"螢幕快照", @"スクリーンショット", @"스크린샷", @"Capture d’écran",
                       @"Capture d'écran", @"Bildschirmfoto", @"Captura de pantalla"];
    NSArray *formats = @[@"png", @"jpg", @"jpeg", @"heic", @"tif", @"tiff", @"gif", @"pdf"];
    NSNumber *local = nil;
    [folder getResourceValue:&local forKey:NSURLVolumeIsLocalKey error:nil];
    struct stat info;
    BOOL available = local.boolValue && !stat(folder.fileSystemRepresentation, &info) && !(info.st_flags & SF_DATALESS);
    NSArray *files = available ? [NSFileManager.defaultManager contentsOfDirectoryAtURL:folder
        includingPropertiesForKeys:@[] options:NSDirectoryEnumerationSkipsHiddenFiles error:nil] : nil;
    NSMutableDictionary<NSURL *, NSDate *> *shots = [NSMutableDictionary dictionary];
    for (NSURL *url in files) {
        if (![formats containsObject:url.pathExtension.lowercaseString] || lstat(url.fileSystemRepresentation, &info) ||
            !S_ISREG(info.st_mode) || (info.st_flags & SF_DATALESS) || !screenshotName(url, names)) continue;
        shots[url] = [NSDate dateWithTimeIntervalSince1970:
                      info.st_mtimespec.tv_sec + info.st_mtimespec.tv_nsec / 1e9];
    }
    NSDateFormatter *stamp = [NSDateFormatter new];
    stamp.dateStyle = NSDateFormatterMediumStyle;
    stamp.timeStyle = NSDateFormatterMediumStyle;
    stamp.doesRelativeDateFormatting = YES;
    for (NSURL *url in [shots keysSortedByValueUsingSelector:@selector(compare:)].reverseObjectEnumerator) {
        if (!localScreenshot(url)) continue;
        NSImage *thumb = screenshotThumbnail(url);
        if (!thumb) continue;
        NSMenuItem *item = [MisoScreenshotItem item:[stamp stringFromDate:shots[url]] url:url];
        item.image = thumb;
        item.toolTip = url.lastPathComponent;
        [menu addItem:item];
        if (menu.numberOfItems == 5) break;
    }
    if (!menu.numberOfItems) {
        NSString *message = files ? @"No local screenshots yet" : @"Cannot read the screenshots folder";
        [menu addItemWithTitle:message action:nil keyEquivalent:@""].enabled = NO;
    }
    [menu addItem:NSMenuItem.separatorItem];
    [menu addItem:[MisoScreenshotItem item:@"Open Screenshots Folder" url:folder]];
    return menu;
}

static NSMenu *screenshotMenu(void) {
    NSDictionary *prefs = [NSUserDefaults.standardUserDefaults persistentDomainForName:@"com.apple.screencapture"];
    NSString *path = [prefs[@"location"] stringByExpandingTildeInPath];
    if (!path.isAbsolutePath) path = [@"~/Desktop" stringByExpandingTildeInPath];
    return screenshotsInFolder([NSURL fileURLWithPath:path isDirectory:YES], prefs[@"name"]);
}
