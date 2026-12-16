#ifdef __linux__
#define _POSIX_C_SOURCE 200809L
#endif
#define GLIB_VERSION_MIN_REQUIRED GLIB_VERSION_2_50
#include <errno.h>
#include <fcntl.h>
#include <unistd.h>
#include <gtk/gtk.h>
#include <gio/gunixoutputstream.h>
#ifdef GDK_WINDOWING_X11
#include <gdk/gdkx.h>
#endif
#include "../pet.h"
#include "screenshots.h"

enum { CELL_W = 2 * PET_WIDTH, CELL_H = 2 * PET_HEIGHT };
static GtkWidget *window, *menu, *picker, *history, *bear;
static GtkWidget *pause_item, *sleep_item;
static GtkStatusIcon *tray;
static cairo_surface_t *atlas, *bed;
static cairo_region_t *silhouette;
static GPtrArray *pictures;
static Pet pet;
static PetFrame frame;
static double scale = 1;
static bool paused, edge, ignore_clicks;
static gint64 last_tick;
static guint timer;
static const char *executable;
static int startup_error;

static void paint_sprite(cairo_t *cr) {
    cairo_set_operator(cr, CAIRO_OPERATOR_SOURCE);
    cairo_set_source_rgba(cr, 0, 0, 0, 0);
    cairo_paint(cr);
    cairo_set_operator(cr, CAIRO_OPERATOR_OVER);
    cairo_scale(cr, scale, scale);
    if (frame.left) {
        cairo_translate(cr, PET_WIDTH, 0);
        cairo_scale(cr, -1, 1);
    }
    if (frame.bed) {
        cairo_save(cr);
        cairo_scale(cr, 0.5, 0.5);
        cairo_set_source_surface(cr, bed, 0, 0);
        cairo_paint(cr);
        cairo_restore(cr);
        cairo_translate(cr, 0, -9);
    }
    if (pictures) {
        GdkPixbuf *picture = g_ptr_array_index(pictures, pet_picture_index(frame, pictures->len));
        int w = gdk_pixbuf_get_width(picture), h = gdk_pixbuf_get_height(picture);
        double fit = MIN(132.0 / w, (frame.bed ? 110.0 : 116.0) / h);
        cairo_translate(cr, (PET_WIDTH - w * fit) / 2,
                        PET_HEIGHT - 6 - frame.lift / scale - h * fit);
        cairo_scale(cr, fit, fit);
        gdk_cairo_set_source_pixbuf(cr, picture, 0, 0);
        cairo_paint(cr);
    } else {
        cairo_scale(cr, 0.5, 0.5);
        cairo_set_source_surface(cr, atlas, -frame.col * CELL_W, -frame.row * CELL_H);
        cairo_rectangle(cr, 0, 0, CELL_W, CELL_H);
        cairo_fill(cr);
    }
}

static gboolean draw(GtkWidget *widget, cairo_t *cr, gpointer data) {
    paint_sprite(cr);
    // Render the same silhouette at logical resolution, even on HiDPI screens.
    g_clear_pointer(&silhouette, cairo_region_destroy);
    if (ignore_clicks) {
        silhouette = cairo_region_create();
    } else {
        cairo_surface_t *mask = cairo_image_surface_create(CAIRO_FORMAT_A8,
            PET_WIDTH * scale, PET_HEIGHT * scale);
        cairo_t *alpha = cairo_create(mask);
        paint_sprite(alpha);
        cairo_destroy(alpha);
        silhouette = gdk_cairo_region_create_from_surface(mask);
        cairo_surface_destroy(mask);
    }
    gtk_widget_input_shape_combine_region(widget, silhouette);
    return TRUE;
}

static bool controls_visible(void) {
    return picker || gtk_widget_get_mapped(menu) || gtk_widget_get_mapped(history);
}

static gboolean tick(gpointer data) {
    if (last_tick && controls_visible()) {
        last_tick = g_get_monotonic_time();
        return G_SOURCE_CONTINUE;
    }
    int x, y;
    GdkRectangle work;
    GdkDisplay *display = gtk_widget_get_display(window);
    GdkSeat *seat = gdk_display_get_default_seat(display);
    GdkDevice *pointer = seat ? gdk_seat_get_pointer(seat) : NULL;
    if (!pointer) return G_SOURCE_CONTINUE;
    gdk_device_get_position(pointer, NULL, &x, &y);
    GdkMonitor *monitor = gdk_display_get_monitor_at_point(display, x, y);
    if (!monitor) return G_SOURCE_CONTINUE;
    gdk_monitor_get_workarea(monitor, &work);

    gint64 now = g_get_monotonic_time();
    double dt = last_tick ? (now - last_tick) / 1e6 : 0;
    PetFrame prev = frame;
    // Keep an easy click target under the pointer, with idle animation.
    bool hover = silhouette && cairo_region_contains_point(silhouette, x - frame.x, y - frame.y);
    frame = pet_tick(&pet, dt, hover ? pet.x : x, hover ? pet.y - 10 * scale : y,
                     work.x, work.y, work.width, work.height,
                     scale, edge, paused, pictures && pictures->len == 1);
    bool tracking = !pictures && cairo_image_surface_get_height(atlas) == CELL_H * PET_TRACKING_ROWS;
    frame = pet_look(&pet, frame, dt, x, y, scale, paused, tracking);
    if (!last_tick || prev.x != frame.x || prev.y != frame.y)
        gtk_window_move(GTK_WINDOW(window), frame.x, frame.y);
    if (!last_tick || prev.left != frame.left || prev.lift != frame.lift || prev.bed != frame.bed ||
        prev.col != frame.col || prev.row != frame.row)
        gtk_widget_queue_draw(window);
    last_tick = now;
    return G_SOURCE_CONTINUE;
}

static void refresh(void) {
    last_tick = 0;
    tick(NULL);
    if (paused && timer) {
        g_source_remove(timer);
        timer = 0;
    } else if (!paused && !timer) {
        timer = g_timeout_add(16, tick, NULL);
    }
}

static void set_size(GtkCheckMenuItem *item, gpointer percent) {
    if (!gtk_check_menu_item_get_active(item)) return;
    scale = GPOINTER_TO_INT(percent) / 100.0;
    gtk_window_resize(GTK_WINDOW(window), PET_WIDTH * scale, PET_HEIGHT * scale);
    refresh();
}

static void toggle_pause(GtkMenuItem *item, gpointer data) {
    paused = !paused;
    gtk_menu_item_set_label(item, paused ? "Resume Chasing" : "Pause Chasing");
    refresh();
}

static void toggle_sleep(GtkMenuItem *item, gpointer data) {
    pet_sleep(&pet, !pet.sleeping);
    paused = false;
    gtk_menu_item_set_label(GTK_MENU_ITEM(pause_item), "Pause Chasing");
    gtk_widget_set_sensitive(pause_item, !pet.sleeping);
    gtk_menu_item_set_label(item, pet.sleeping ? "Wake Up" : "Sleep Mode");
    refresh();
}

static void toggle_edge(GtkCheckMenuItem *item, gpointer data) {
    edge = gtk_check_menu_item_get_active(item);
}

static void toggle_clicks(GtkCheckMenuItem *item, gpointer data) {
    ignore_clicks = gtk_check_menu_item_get_active(item);
    gtk_widget_queue_draw(window);
}

static void report_error(const char *message) {
    GtkWidget *alert = gtk_message_dialog_new(picker ? GTK_WINDOW(picker) : NULL,
        GTK_DIALOG_MODAL, GTK_MESSAGE_ERROR, GTK_BUTTONS_CLOSE, "%s", message);
    gtk_dialog_run(GTK_DIALOG(alert));
    gtk_widget_destroy(alert);
}

static char *asset_path(const char *filename) {
    g_autofree char *binary = g_file_read_link("/proc/self/exe", NULL);
    if (!binary) binary = g_find_program_in_path(executable);
    g_autofree char *dir = g_path_get_dirname(binary ? binary : executable);
    return g_build_filename(dir, "..", filename, NULL);
}

static bool sheet_size(int width, int height) {
    return width == CELL_W * PET_COLS &&
           (height == CELL_H * PET_ROWS || height == CELL_H * PET_TRACKING_ROWS);
}

static gboolean valid_sheet(const char *file) {
    if (!file || g_file_test(file, G_FILE_TEST_IS_SYMLINK) ||
        !g_file_test(file, G_FILE_TEST_IS_REGULAR)) return FALSE;
    int width, height;
    GdkPixbufFormat *format = gdk_pixbuf_get_file_info(file, &width, &height);
    if (!format || !sheet_size(width, height)) return FALSE;
    g_autofree char *type = gdk_pixbuf_format_get_name(format);
    return g_str_equal(type, "png");
}

static void select_sheet(cairo_surface_t *sheet) {
    if (atlas) cairo_surface_destroy(atlas);
    atlas = sheet;
    g_clear_pointer(&pictures, g_ptr_array_unref);
}

static gboolean load_atlas(const char *filename) {
    g_autofree char *file = asset_path(filename);
    cairo_surface_t *sheet = cairo_image_surface_create_from_png(file);
    if (!sheet_size(cairo_image_surface_get_width(sheet), cairo_image_surface_get_height(sheet))) {
        g_autofree char *message = g_strdup_printf("Missing or invalid sprite sheet at %s", file);
        if (window) report_error(message);
        else g_printerr("%s\n", message);
        cairo_surface_destroy(sheet);
        return FALSE;
    }
    select_sheet(sheet);
    return TRUE;
}

static void choose_pet(GtkMenuItem *item, gpointer filename) {
    if (load_atlas(filename)) refresh();
}

static gint compare_names(gconstpointer a, gconstpointer b) {
    g_autofree char *name_a = g_filename_display_basename(a);
    g_autofree char *name_b = g_filename_display_basename(b);
    g_autofree char *key_a = g_utf8_collate_key_for_filename(name_a, -1);
    g_autofree char *key_b = g_utf8_collate_key_for_filename(name_b, -1);
    return g_strcmp0(key_a, key_b);
}

// Recheck optional presets when the controls open so new sheets work immediately.
static void refresh_presets(void) {
    g_autoptr(GList) items = gtk_container_get_children(GTK_CONTAINER(menu));
    int pos = g_list_index(items, bear) + 1;
    for (GList *i = g_list_nth(items, pos); i && g_object_get_data(i->data, "sheet"); i = i->next)
        gtk_widget_destroy(i->data);

    g_autofree char *path = asset_path("pets");
    if (g_file_test(path, G_FILE_TEST_IS_SYMLINK)) return;
    g_autoptr(GDir) dir = g_dir_open(path, 0, NULL);
    if (!dir) return;
    GSList *names = NULL;
    const char *name;
    while ((name = g_dir_read_name(dir))) {
        const char *ext = strrchr(name, '.');
        if (*name == '.' || !ext || g_ascii_strcasecmp(ext, ".png")) continue;
        g_autofree char *file = g_build_filename(path, name, NULL);
        if (valid_sheet(file)) names = g_slist_prepend(names, g_strdup(name));
    }
    names = g_slist_sort(names, compare_names);
    for (GSList *i = names; i; i = i->next) {
        g_autofree char *label = g_filename_display_name(i->data);
        *strrchr(label, '.') = '\0';
        GtkWidget *item = gtk_menu_item_new_with_label(label);
        char *file = g_build_filename("pets", i->data, NULL);
        g_object_set_data_full(G_OBJECT(item), "sheet", file, g_free);
        g_signal_connect(item, "activate", G_CALLBACK(choose_pet), file);
        gtk_menu_shell_insert(GTK_MENU_SHELL(menu), item, pos++);
        gtk_widget_show(item);
    }
    g_slist_free_full(names, g_free);
}

static char *cartoon_name(const char *path) {
    g_autofree char *base = g_filename_display_basename(path);
    char *ext = strrchr(base, '.');
    if (ext) *ext = '\0';
    GString *name = g_string_new(NULL);
    for (const char *p = base; *p && name->len < 128; p = g_utf8_next_char(p)) {
        gunichar c = g_utf8_get_char(p);
        if (g_unichar_isalnum(c) || c == '-' || c == '_') g_string_append_unichar(name, c);
        else if (name->len && name->str[name->len - 1] != ' ') g_string_append_c(name, ' ');
    }
    if (!name->len) g_string_append(name, "Cartoon");
    return g_strchomp(g_string_free(name, FALSE));
}

static gboolean save_cartoon(const char *source, GMappedFile *bytes, GError **error) {
    g_autofree char *path = asset_path("pets");
    g_autofree char *base = cartoon_name(source);
    g_autofree char *name = NULL;
    if (g_mkdir(path, 0700) < 0 && errno != EEXIST) goto failed;
    // Keep the directory open and create exclusively. Existing files and
    // symlinks are never followed or replaced, even on repeated imports.
    int dir = open(path, O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC);
    if (dir < 0) goto failed;
    int fd;
    for (int i = 1; ; i++) {
        g_free(name);
        name = i == 1 ? g_strdup_printf("%s.png", base) : g_strdup_printf("%s %d.png", base, i);
        fd = openat(dir, name, O_CREAT | O_EXCL | O_WRONLY | O_NOFOLLOW | O_CLOEXEC, 0600);
        if (fd >= 0 || errno != EEXIST) break;
    }
    if (fd < 0) {
        int saved = errno;
        close(dir);
        errno = saved;
        goto failed;
    }
    GOutputStream *out = g_unix_output_stream_new(fd, TRUE);
    gboolean ok = g_output_stream_write_all(out, g_mapped_file_get_contents(bytes),
        g_mapped_file_get_length(bytes), NULL, NULL, error) && g_output_stream_close(out, NULL, error);
    g_object_unref(out);
    if (!ok) unlinkat(dir, name, 0);
    close(dir);
    return ok;
failed:
    g_set_error(error, G_FILE_ERROR, g_file_error_from_errno(errno),
                "Could not save the cartoon in %s. %s", path, g_strerror(errno));
    return FALSE;
}

static cairo_status_t read_png(void *source, unsigned char *data, unsigned int size) {
    gsize count;
    return g_input_stream_read_all(source, data, size, &count, NULL, NULL) && count == size
        ? CAIRO_STATUS_SUCCESS : CAIRO_STATUS_READ_ERROR;
}

static gboolean import_cartoon(const char *path, GError **error) {
    // Check dimensions before decoding, then save only the data we decoded.
    int fd = valid_sheet(path) ? open(path, O_RDONLY | O_NOFOLLOW | O_CLOEXEC | O_NONBLOCK) : -1;
    if (fd < 0) {
        g_set_error_literal(error, G_FILE_ERROR, G_FILE_ERROR_INVAL,
            "Choose a local 5120 × 1536 or 5120 × 1280 PNG sprite sheet from Make a Cartoon.");
        return FALSE;
    }
    g_autoptr(GMappedFile) bytes = g_mapped_file_new_from_fd(fd, FALSE, error);
    close(fd);
    if (!bytes) return FALSE;
    g_autoptr(GInputStream) source = g_memory_input_stream_new_from_data(
        g_mapped_file_get_contents(bytes), g_mapped_file_get_length(bytes), NULL);
    cairo_surface_t *sheet = cairo_image_surface_create_from_png_stream(read_png, source);
    if (!sheet_size(cairo_image_surface_get_width(sheet), cairo_image_surface_get_height(sheet))) {
        g_set_error_literal(error, G_FILE_ERROR, G_FILE_ERROR_INVAL, "This cartoon PNG is damaged.");
    } else if (save_cartoon(path, bytes, error)) {
        select_sheet(sheet);
        return TRUE;
    }
    cairo_surface_destroy(sheet);
    return FALSE;
}

static void load_pictures(GSList *paths) {
    if (!paths || g_slist_length(paths) > PET_COLS) {
        report_error("Choose between 1 and 16 local PNG or JPEG pictures.");
        return;
    }
    g_autoptr(GPtrArray) frames = g_ptr_array_new_with_free_func(g_object_unref);
    for (GSList *path = paths; path; path = path->next) {
        g_autoptr(GError) error = NULL;
        // Fit the largest pet size on a 2x display, keeping the original aspect.
        g_autoptr(GdkPixbuf) image = gdk_pixbuf_new_from_file_at_scale(path->data, 396, 396, TRUE, &error);
        if (!image) {
            report_error(error->message);
            return;
        }
        g_ptr_array_add(frames, gdk_pixbuf_apply_embedded_orientation(image));
    }
    g_clear_pointer(&pictures, g_ptr_array_unref);
    pictures = g_steal_pointer(&frames);
    refresh();
}

static void picker_response(GtkDialog *dialog, gint response, gpointer cartoon) {
    if (response == GTK_RESPONSE_ACCEPT && cartoon) {
        g_autofree char *path = gtk_file_chooser_get_filename(GTK_FILE_CHOOSER(dialog));
        g_autoptr(GError) error = NULL;
        if (import_cartoon(path, &error)) refresh();
        else report_error(error->message);
    } else if (response == GTK_RESPONSE_ACCEPT) {
        GSList *paths = gtk_file_chooser_get_filenames(GTK_FILE_CHOOSER(dialog));
        paths = g_slist_sort(paths, compare_names);
        load_pictures(paths);
        g_slist_free_full(paths, g_free);
    }
    gtk_widget_destroy(picker);
    picker = NULL;
    gtk_widget_show(window);
}

static void choose_pictures(GtkMenuItem *item, gpointer cartoon) {
    picker = gtk_file_chooser_dialog_new(cartoon ? "Import Cartoon" : "Choose Pictures",
                                        NULL, GTK_FILE_CHOOSER_ACTION_OPEN,
                                        "Cancel", GTK_RESPONSE_CANCEL, "Open", GTK_RESPONSE_ACCEPT, NULL);
    GtkFileChooser *chooser = GTK_FILE_CHOOSER(picker);
    gtk_file_chooser_set_local_only(chooser, TRUE);
    gtk_file_chooser_set_select_multiple(chooser, !cartoon);
    GtkFileFilter *filter = gtk_file_filter_new();
    gtk_file_filter_set_name(filter, cartoon ? "Cartoon PNG" : "PNG and JPEG pictures");
    gtk_file_filter_add_mime_type(filter, "image/png");
    if (!cartoon) gtk_file_filter_add_mime_type(filter, "image/jpeg");
    gtk_file_chooser_add_filter(chooser, filter);
    gtk_file_chooser_set_extra_widget(chooser, gtk_label_new(cartoon ?
        "Choose a 5120 × 1536 or 5120 × 1280 PNG saved from Make a Cartoon." :
        "Pick one PNG or JPG, or up to 16 right-facing frames in filename order."));
    gtk_widget_hide(window);
    g_signal_connect(picker, "response", G_CALLBACK(picker_response), cartoon);
    gtk_widget_show(picker);
}

static void open_path(GtkMenuItem *item, gpointer data) {
    g_autoptr(GError) error = NULL;
    const char *path = g_object_get_data(G_OBJECT(item), "path");
    if (!g_file_test(path, G_FILE_TEST_EXISTS)) {
        report_error("This file or folder is no longer available.");
        return;
    }
    g_autofree char *uri = g_filename_to_uri(path, NULL, &error);
    if (!uri || !gtk_show_uri_on_window(NULL, uri, gtk_get_current_event_time(), &error))
        report_error(error->message);
}

static void add_shortcut(const char *path, const char *label) {
    GtkWidget *item = gtk_menu_item_new();
    GtkWidget *row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 10);
    if (!label) {
        g_autoptr(GdkPixbuf) preview = gdk_pixbuf_new_from_file_at_scale(path, 80, 48, TRUE, NULL);
        if (preview) gtk_container_add(GTK_CONTAINER(row), gtk_image_new_from_pixbuf(preview));
    }
    g_autofree char *name = g_filename_display_basename(path);
    GtkWidget *text = gtk_label_new(label ? label : name);
    gtk_label_set_ellipsize(GTK_LABEL(text), PANGO_ELLIPSIZE_MIDDLE);
    gtk_label_set_max_width_chars(GTK_LABEL(text), 40);
    gtk_container_add(GTK_CONTAINER(row), text);
    gtk_container_add(GTK_CONTAINER(item), row);
    g_object_set_data_full(G_OBJECT(item), "path", g_strdup(path), g_free);
    g_signal_connect(item, "activate", G_CALLBACK(open_path), NULL);
    gtk_menu_shell_append(GTK_MENU_SHELL(history), item);
}

static void show_history(GtkMenuItem *item, gpointer data) {
    g_autoptr(GList) previous = gtk_container_get_children(GTK_CONTAINER(history));
    for (GList *child = previous; child; child = child->next) gtk_widget_destroy(child->data);
    g_autofree char *directory = NULL;
    g_autoptr(GPtrArray) paths = recent_screenshots(&directory);
    for (guint i = 0; i < paths->len; i++) add_shortcut(g_ptr_array_index(paths, i), NULL);
    if (!paths->len) {
        GtkWidget *empty = gtk_menu_item_new_with_label("No screenshots yet");
        gtk_widget_set_sensitive(empty, FALSE);
        gtk_menu_shell_append(GTK_MENU_SHELL(history), empty);
    }
    gtk_menu_shell_append(GTK_MENU_SHELL(history), gtk_separator_menu_item_new());
    add_shortcut(directory, "Open Screenshots Folder");
    gtk_widget_show_all(history);
    gtk_menu_popup_at_pointer(GTK_MENU(history), NULL);
}

static GtkWidget *append(GtkWidget *item) {
    gtk_menu_shell_append(GTK_MENU_SHELL(menu), item);
    return item;
}

// GtkStatusIcon works with classic XEmbed trays. Launching Miso again calls
// the same menu through GtkApplication, including on desktops without a tray.
G_GNUC_BEGIN_IGNORE_DEPRECATIONS
static void open_menu(GtkStatusIcon *icon, guint button, guint time, gpointer data) {
    if (picker) gtk_window_present(GTK_WINDOW(picker));
    else if (!controls_visible()) {
        refresh_presets();
        gtk_menu_popup(GTK_MENU(menu), NULL, NULL, NULL, NULL, button, time);
    }
}

static void tray_clicked(GtkStatusIcon *icon, gpointer data) {
    open_menu(icon, 0, gtk_get_current_event_time(), NULL);
}

static gboolean pet_clicked(GtkWidget *widget, GdkEventButton *event, gpointer data) {
    if (ignore_clicks) return FALSE;
    if (event->button == GDK_BUTTON_PRIMARY) {
        if (pet.sleeping) toggle_sleep(GTK_MENU_ITEM(sleep_item), NULL);
        else show_history(NULL, NULL);
    } else if (event->button == GDK_BUTTON_SECONDARY) open_menu(NULL, event->button, event->time, NULL);
    return TRUE;
}

static void make_controls(GtkApplication *app) {
    history = gtk_menu_new();
    menu = gtk_menu_new();
    pause_item = append(gtk_menu_item_new_with_label("Pause Chasing"));
    g_signal_connect(pause_item, "activate", G_CALLBACK(toggle_pause), NULL);
    sleep_item = append(gtk_menu_item_new_with_label("Sleep Mode"));
    g_signal_connect(sleep_item, "activate", G_CALLBACK(toggle_sleep), NULL);
    GtkWidget *bottom = append(gtk_check_menu_item_new_with_label("Stay Along Bottom Edge"));
    g_signal_connect(bottom, "toggled", G_CALLBACK(toggle_edge), NULL);
    GtkWidget *ignore = append(gtk_check_menu_item_new_with_label("Ignore Pet Clicks"));
    g_signal_connect(ignore, "toggled", G_CALLBACK(toggle_clicks), NULL);
    GtkWidget *size = append(gtk_menu_item_new_with_label("Size"));
    GtkWidget *options = gtk_menu_new();
    gtk_menu_item_set_submenu(GTK_MENU_ITEM(size), options);
    GSList *group = NULL;
    const int sizes[] = {75, 100, 150};
    for (guint i = 0; i < G_N_ELEMENTS(sizes); ++i) {
        int percent = sizes[i];
        g_autofree char *label = g_strdup_printf("%d%%", percent);
        GtkWidget *item = gtk_radio_menu_item_new_with_label(group, label);
        gtk_menu_shell_append(GTK_MENU_SHELL(options), item);
        group = gtk_radio_menu_item_get_group(GTK_RADIO_MENU_ITEM(item));
        gtk_check_menu_item_set_active(GTK_CHECK_MENU_ITEM(item), percent == 100);
        g_signal_connect(item, "toggled", G_CALLBACK(set_size), GINT_TO_POINTER(percent));
    }
    append(gtk_separator_menu_item_new());
    GtkWidget *cat = append(gtk_menu_item_new_with_label("Miso the Cat"));
    g_signal_connect(cat, "activate", G_CALLBACK(choose_pet), "miso.png");
    bear = append(gtk_menu_item_new_with_label("Maple the Bear"));
    g_signal_connect(bear, "activate", G_CALLBACK(choose_pet), "bear.png");
    GtkWidget *choose = append(gtk_menu_item_new_with_label("Choose Pictures…"));
    g_signal_connect(choose, "activate", G_CALLBACK(choose_pictures), NULL);
    GtkWidget *maker = append(gtk_menu_item_new_with_label("Make a Cartoon…"));
    g_object_set_data_full(G_OBJECT(maker), "path", asset_path("maker/index.html"), g_free);
    g_signal_connect(maker, "activate", G_CALLBACK(open_path), NULL);
    GtkWidget *import = append(gtk_menu_item_new_with_label("Import Cartoon…"));
    g_signal_connect(import, "activate", G_CALLBACK(choose_pictures), GINT_TO_POINTER(1));
    append(gtk_separator_menu_item_new());
    GtkWidget *recent = append(gtk_menu_item_new_with_label("Recent Screenshots…"));
    g_signal_connect(recent, "activate", G_CALLBACK(show_history), NULL);
    append(gtk_separator_menu_item_new());
    GtkWidget *quit = append(gtk_menu_item_new_with_label("Quit Miso"));
    g_signal_connect_swapped(quit, "activate", G_CALLBACK(g_application_quit), app);
    gtk_widget_show_all(menu);

    g_autoptr(GdkPixbuf) icon = gdk_pixbuf_get_from_surface(atlas, 0, 0, CELL_W, CELL_H);
    tray = gtk_status_icon_new_from_pixbuf(icon);
    gtk_status_icon_set_tooltip_text(tray, "Miso");
    g_signal_connect(tray, "activate", G_CALLBACK(tray_clicked), NULL);
    g_signal_connect(tray, "popup-menu", G_CALLBACK(open_menu), NULL);
}
G_GNUC_END_IGNORE_DEPRECATIONS

#ifdef GDK_WINDOWING_X11
// An unmanaged window has no WM frame. Raise it when another app takes
// focus, without grabbing focus or polling the stacking order every frame.
static GdkFilterReturn on_root_event(GdkXEvent *event, GdkEvent *translated, gpointer data) {
    XEvent *x = event;
    if (x->type == PropertyNotify &&
        x->xproperty.atom == gdk_x11_get_xatom_by_name("_NET_ACTIVE_WINDOW") &&
        gtk_widget_get_mapped(window) && !controls_visible())
        gdk_window_raise(gtk_widget_get_window(window));
    return GDK_FILTER_CONTINUE;
}
#endif

static void activate(GtkApplication *app, gpointer data) {
    if (window) {
        open_menu(NULL, 0, GDK_CURRENT_TIME, NULL);
        return;
    }
    GdkScreen *screen = gdk_screen_get_default();
    GdkVisual *rgba = gdk_screen_get_rgba_visual(screen);
    if (!rgba || !gdk_screen_is_composited(screen) ||
        !gdk_display_supports_input_shapes(gdk_display_get_default())) {
        g_printerr("Miso needs an X11 compositor with transparency and click-through support.\n");
        startup_error = 1;
        return;
    }
    if (!load_atlas("miso.png")) {
        startup_error = 1;
        return;
    }
    g_autofree char *bed_file = asset_path("bed.png");
    bed = cairo_image_surface_create_from_png(bed_file);
    if (cairo_image_surface_get_width(bed) != CELL_W || cairo_image_surface_get_height(bed) != CELL_H) {
        g_printerr("Missing or invalid bed at %s\n", bed_file);
        startup_error = 1;
        return;
    }

    // A managed, borderless window still gets a frame on some X11 desktops.
    // That frame eats clicks even when its child has an empty input region.
    window = gtk_window_new(GTK_WINDOW_POPUP);
    gtk_window_set_application(GTK_WINDOW(window), app);
    gtk_window_set_type_hint(GTK_WINDOW(window), GDK_WINDOW_TYPE_HINT_DND);
    gtk_window_set_accept_focus(GTK_WINDOW(window), FALSE);
    gtk_window_set_focus_on_map(GTK_WINDOW(window), FALSE);
    gtk_window_set_default_size(GTK_WINDOW(window), PET_WIDTH, PET_HEIGHT);
    gtk_widget_set_visual(window, rgba);
    gtk_widget_set_app_paintable(window, TRUE);
    gtk_widget_add_events(window, GDK_BUTTON_PRESS_MASK);
    gtk_widget_realize(window);
    cairo_region_t *empty = cairo_region_create();
    gtk_widget_input_shape_combine_region(window, empty);
    cairo_region_destroy(empty);
    g_signal_connect(window, "draw", G_CALLBACK(draw), NULL);
    g_signal_connect(window, "button-press-event", G_CALLBACK(pet_clicked), NULL);
    make_controls(app);
#ifdef GDK_WINDOWING_X11
    GdkWindow *root = gdk_get_default_root_window();
    gdk_window_set_events(root, gdk_window_get_events(root) | GDK_PROPERTY_CHANGE_MASK);
    gdk_window_add_filter(root, on_root_event, NULL);
#endif
    refresh();
    gtk_widget_show(window);
}

int main(int argc, char **argv) {
    g_set_application_name("Miso");
    gdk_set_allowed_backends("x11");
    if (g_strcmp0(g_getenv("XDG_SESSION_TYPE"), "wayland") == 0 || !gtk_init_check(&argc, &argv)) {
        g_printerr("Miso needs an Xorg session. Global pointer tracking is unavailable on Wayland.\n");
        return 1;
    }
    executable = argv[0];
    g_autoptr(GtkApplication) app = gtk_application_new("io.github.houfu0702.Miso", 0);
    g_signal_connect(app, "activate", G_CALLBACK(activate), NULL);
    int status = g_application_run(G_APPLICATION(app), argc, argv);
    if (timer) g_source_remove(timer);
    g_clear_object(&tray);
    g_clear_pointer(&pictures, g_ptr_array_unref);
    g_clear_pointer(&silhouette, cairo_region_destroy);
    if (atlas) cairo_surface_destroy(atlas);
    if (bed) cairo_surface_destroy(bed);
    return startup_error ? startup_error : status;
}
