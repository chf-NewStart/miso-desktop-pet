#ifndef MISO_SCREENSHOTS_H
#define MISO_SCREENSHOTS_H

#include <glib.h>
#include <glib/gstdio.h>
#include <string.h>

static gboolean screenshot_name(const char *name) {
    static const char *prefixes[] = {
        "screenshot", "screen shot", "screencapture", "spectacle", "flameshot",
        "capture d’écran", "capture d'écran", "captura de ", "bildschirmfoto",
        "schermata", "schermafbeelding", "zrzut ekranu", "снимок экрана",
        "截图", "截屏", "屏幕截图", "螢幕截圖", "スクリーンショット", "스크린샷"
    };
    if (!g_utf8_validate(name, -1, NULL)) return FALSE;
    g_autofree char *folded = g_utf8_casefold(name, -1);
    for (guint i = 0; i < G_N_ELEMENTS(prefixes); i++)
        if (g_str_has_prefix(folded, prefixes[i])) return TRUE;
    return FALSE;
}

// Check both the filename and signature before offering to open an image.
static gboolean screenshot_image(const char *path, const char *ext) {
    gboolean png = !g_ascii_strcasecmp(ext, ".png");
    gboolean jpeg = !g_ascii_strcasecmp(ext, ".jpg") || !g_ascii_strcasecmp(ext, ".jpeg");
    gboolean webp = !g_ascii_strcasecmp(ext, ".webp");
    if (!png && !jpeg && !webp) return FALSE;
    unsigned char h[12];
    FILE *file = g_fopen(path, "rb");
    if (!file) return FALSE;
    size_t n = fread(h, 1, sizeof h, file);
    fclose(file);
    return n == sizeof h && (
        (png && !memcmp(h, "\x89PNG\r\n\032\n", 8)) ||
        (jpeg && !memcmp(h, "\xff\xd8\xff", 3)) ||
        (webp && !memcmp(h, "RIFF", 4) && !memcmp(h+8, "WEBP", 4)));
}

static gboolean screenshot_dir(const char *dir) {
    return dir && g_path_is_absolute(dir) && !g_file_test(dir, G_FILE_TEST_IS_SYMLINK)
        && g_file_test(dir, G_FILE_TEST_IS_DIR);
}

// The caller owns both *directory and the array (including its strings).
static GPtrArray *recent_screenshots(char **directory) {
    const char *home = g_get_home_dir();
    const char *pics = g_get_user_special_dir(G_USER_DIRECTORY_PICTURES);
    const char *desktop = g_get_user_special_dir(G_USER_DIRECTORY_DESKTOP);
    g_autofree char *fallback = g_build_filename(home, "Pictures", NULL);
    if (!screenshot_dir(pics)) pics = screenshot_dir(fallback) ? fallback : home;
    g_autofree char *shots = g_build_filename(pics, "Screenshots", NULL);
    const char *dirs[] = {shots, pics, desktop, home};
    *directory = g_strdup(screenshot_dir(shots) ? shots : pics);

    enum { LIMIT = 5 };
    GPtrArray *paths = g_ptr_array_new_with_free_func(g_free);
    time_t modified[LIMIT + 1];
    for (guint i = 0; i < G_N_ELEMENTS(dirs); i++) {
        if (!screenshot_dir(dirs[i])) continue;
        guint prev = 0;
        while (prev < i && g_strcmp0(dirs[prev], dirs[i])) prev++;
        if (prev < i) continue; // XDG may map multiple folders to home.
        GDir *dir = g_dir_open(dirs[i], 0, NULL);
        if (!dir) continue;
        const char *name;
        while ((name = g_dir_read_name(dir))) {
            const char *ext = strrchr(name, '.');
            if (*name == '.' || !ext || (i != 0 && !screenshot_name(name))) continue;
            g_autofree char *path = g_build_filename(dirs[i], name, NULL);
            GStatBuf st;
            if (g_file_test(path, G_FILE_TEST_IS_SYMLINK) || g_stat(path, &st) ||
                !S_ISREG(st.st_mode)) continue;
            // Keep only the newest five. Break mtime ties by filename.
            guint pos = 0;
            while (pos < paths->len && (modified[pos] > st.st_mtime ||
                   (modified[pos] == st.st_mtime && strcmp(paths->pdata[pos], path) > 0))) pos++;
            if (pos == LIMIT || !screenshot_image(path, ext)) continue;
            for (guint j = paths->len; j > pos; j--) modified[j] = modified[j-1];
            modified[pos] = st.st_mtime;
            g_ptr_array_insert(paths, pos, g_steal_pointer(&path));
            if (paths->len > LIMIT) g_ptr_array_remove_index(paths, LIMIT);
        }
        g_dir_close(dir);
    }
    return paths;
}
#endif
