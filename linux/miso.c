#ifdef __linux__
#define _POSIX_C_SOURCE 200809L
#endif
#define GLIB_VERSION_MIN_REQUIRED GLIB_VERSION_2_50
#include <errno.h>
#include <fcntl.h>
#include <string.h>
#include <unistd.h>
#include <gtk/gtk.h>
#include <gio/gunixoutputstream.h>
#ifdef GDK_WINDOWING_X11
#include <gdk/gdkx.h>
#endif
#include "../pet.h"
#include "../companions.h"
#include "../wheel.h"
#include "../fast.h"
#include "screenshots.h"

enum { CELL_W = 2 * PET_WIDTH, CELL_H = 2 * PET_HEIGHT };
typedef struct PetView {
    GtkWidget *window;
    cairo_surface_t *atlas, *special, *chibi;
    FastState trick;
    bool called, close, boost;
    double bounce;
    int sheet;
    cairo_region_t *silhouette;
    char *filename;
    GPtrArray *pictures;
    Pet pet;
    PetFrame frame;
    int effect;
    struct PetView *partner;
} PetView;

// Slot zero is the main pet. The wheel and its menu belong to the clicked window.
static PetView *group[PET_LIMIT], *target, *pressed;
static int count;
static double group_clock;
static GtkWidget *menu, *picker, *history, *bear;
static GtkWidget *pause_item, *sleep_item, *work_item, *break_item;
static GtkWidget *wheel, *pets, *sizes;
static GtkStatusIcon *tray;
static cairo_surface_t *bed, *desk, *affection, *wheel_art;
static int sector;
static double scale = 1;
#ifndef MISO_INSTALLED
#define MISO_INSTALLED 0
#endif
static bool paused, edge, ignore_clicks, fast_mode = true, smoke_test;
static Wiggle wiggle;
static GdkRectangle last_work;
static const char *const characters[] = {
    [FAST_SKATE] = "pets/Ittisak (Cute).png", [FAST_LEAP] = "pets/Sardaar (Real).png",
    [FAST_RIDE] = "pets/Nasser (Rider).png", [FAST_SWIM] = "pets/Husam (Swimmer).png",
    [FAST_BOX] = "pets/Houfu (Fighter).png"
};
static gint64 last_tick;
static guint timer;
static const char *executable;
static int startup_error;

static void make_window(PetView *view, GtkApplication *app);
static void open_wheel(PetView *view, double px, double py);

static int active_rows(const PetView *view) {
    return view->atlas ? cairo_image_surface_get_height(view->atlas) / CELL_H : 0;
}

static void paint_cell(cairo_t *cr, cairo_surface_t *sheet, int row, int col) {
    cairo_save(cr);
    cairo_scale(cr, 0.5, 0.5);
    cairo_set_source_surface(cr, sheet, -col * CELL_W, -row * CELL_H);
    cairo_rectangle(cr, 0, 0, CELL_W, CELL_H);
    cairo_fill(cr);
    cairo_restore(cr);
}

static void paint_sprite(cairo_t *cr, const PetView *view) {
    PetFrame frame = view->frame;
    cairo_set_operator(cr, CAIRO_OPERATOR_SOURCE);
    cairo_set_source_rgba(cr, 0, 0, 0, 0);
    cairo_paint(cr);
    cairo_set_operator(cr, CAIRO_OPERATOR_OVER);
    cairo_scale(cr, scale, scale);
    cairo_save(cr);
    if (frame.left) {
        cairo_translate(cr, PET_WIDTH, 0);
        cairo_scale(cr, -1, 1);
    }
    if (frame.bed) {
        paint_cell(cr, bed, 0, 0);
        double snuggle = pet_snuggle(&view->pet);
        cairo_translate(cr, 0.6 * snuggle, -9 + snuggle);
    }
    // Full scenes start at row seven. Older pets and ordinary pictures
    // share a foreground strip, including its hit region.
    bool overlay = frame.desk && active_rows(view) < PET_WORK_ROWS;
    if (view->pictures) {
        cairo_save(cr);
        int index = pet_picture_index(frame, view->pictures->len);
        GdkPixbuf *picture = g_ptr_array_index(view->pictures, index);
        int w = gdk_pixbuf_get_width(picture), h = gdk_pixbuf_get_height(picture);
        double fit = MIN(132.0 / w, (frame.bed ? 110.0 : 116.0) / h);
        cairo_translate(cr, (PET_WIDTH - w * fit) / 2,
                        PET_HEIGHT - 6 - frame.lift / scale - h * fit);
        cairo_scale(cr, fit, fit);
        gdk_cairo_set_source_pixbuf(cr, picture, 0, 0);
        cairo_paint(cr);
        cairo_restore(cr);
    } else if (view->sheet != SHEET_BASE) {
        paint_cell(cr, view->sheet == SHEET_CHIBI ? view->chibi : view->special, frame.row, frame.col);
    } else {
        paint_cell(cr, view->atlas, overlay && frame.row == PET_WORK ? PET_IDLE : frame.row, frame.col);
    }
    if (overlay) paint_cell(cr, desk, 0, frame.col);
    cairo_restore(cr);
}

static gboolean draw(GtkWidget *widget, cairo_t *cr, gpointer data) {
    PetView *view = data;
    paint_sprite(cr, view);
    // Hearts stay upright even on left-facing pets. They aren't click targets.
    if (view->effect >= 0)
        paint_cell(cr, affection, view->effect / PET_EFFECT_COLS, view->effect % PET_EFFECT_COLS);
    // Render the same silhouette at logical resolution, even on HiDPI screens.
    g_clear_pointer(&view->silhouette, cairo_region_destroy);
    if (ignore_clicks) {
        view->silhouette = cairo_region_create();
    } else {
        cairo_surface_t *mask = cairo_image_surface_create(CAIRO_FORMAT_A8,
            PET_WIDTH * scale, PET_HEIGHT * scale);
        cairo_t *alpha = cairo_create(mask);
        paint_sprite(alpha, view);
        cairo_destroy(alpha);
        view->silhouette = gdk_cairo_region_create_from_surface(mask);
        cairo_surface_destroy(mask);
    }
    gtk_widget_input_shape_combine_region(widget, view->silhouette);
    return TRUE;
}

static bool controls_visible(void) {
    return picker || wheel_art || gtk_widget_get_mapped(menu) || gtk_widget_get_mapped(history) ||
           gtk_widget_get_mapped(pets) || gtk_widget_get_mapped(sizes);
}

// Both actors' sheets contain the same two-person scene. Compare only its
// first cell when adding a pet or replacing a sheet.
static bool same_scene(cairo_surface_t *a, cairo_surface_t *b) {
    cairo_surface_flush(a);
    cairo_surface_flush(b);
    int sa = cairo_image_surface_get_stride(a), sb = cairo_image_surface_get_stride(b);
    unsigned char *pa = cairo_image_surface_get_data(a), *pb = cairo_image_surface_get_data(b);
    for (int y = PET_SNACK * CELL_H; y < (PET_SNACK + 1) * CELL_H; ++y)
        if (memcmp(pa + y * sa, pb + y * sb, CELL_W * 4)) return false;
    return true;
}

static void unpair_view(PetView *view) {
    PetView *other = view->partner;
    if (!other) return;
    // The clock may be paused while a character is removed or replaced.
    view->pet.scene = other->pet.scene = 0;
    view->pet.together = other->pet.together = 0;
    view->partner = other->partner = NULL;
}

static void pair_view(PetView *view) {
    unpair_view(view);
    if (active_rows(view) < PET_SOCIAL_ROWS) return;
    for (int i = 0; i < count; ++i) {
        PetView *other = group[i];
        if (other == view || other->partner || active_rows(other) < PET_SOCIAL_ROWS) continue;
        if (same_scene(view->atlas, other->atlas)) {
            view->partner = other;
            other->partner = view;
            break;
        }
    }
}

static Pet *partner_pet(const PetView *view) {
    return view->partner ? &view->partner->pet : NULL;
}

static bool can_pause(void) {
    for (int i = 0; i < count; ++i)
        if (pet_parked(&group[i]->pet)) return false;
    return true;
}

static void cancel_press(void) {
    if (pressed) pet_press_cancel(&pressed->pet);
    pressed = NULL;
}

// An implicit button grab keeps routing the drag to the original pet.
// Use screen coordinates so moving that window never feeds back into the drag.
static void update_press(double x, double y, bool released) {
    PetView *view = pressed;
    int action = pet_press_update(&view->pet, g_get_monotonic_time() / 1e6, x, y, released);
    if (action != PET_WAIT && action != PET_DRAG) pressed = NULL;
    if (action == PET_HOLD) {
        open_wheel(view, x, y);
    } else if (action == PET_DRAG || action == PET_DROP) {
        GdkDisplay *display = gtk_widget_get_display(view->window);
        GdkMonitor *monitor = gdk_display_get_monitor_at_point(display, x, y);
        if (!monitor) return;
        GdkRectangle work;
        gdk_monitor_get_workarea(monitor, &work);
        pet_drag_to(&view->pet, x, y, work.x, work.y, work.width, work.height, scale);
    }
}

// Resolve every call before assigning group positions. A selection in
// another application can finish a trick, but never steer or start one.
static void prepare_call(PetGroup *active, int slot, bool fired, bool selecting) {
    PetView *v = group[slot];
    Pet *p = &v->pet;
    bool free = v->trick.kind != FAST_NONE && !pet_parked(p) && !p->scene;
    bool enabled = free && fast_mode && p->touch.state == PET_NONE && !p->touch.remaining;
    if (v->trick.active && v->trick.kind == FAST_LEAP) fired = false;
    if (!enabled || !wiggle.targeting) v->called = false;
    if (!enabled) {
        v->boost = false;
        v->bounce = 0;
        v->trick.active = false;
    } else if (fired) {
        v->called = true;
        v->close = hypot(wiggle.x - p->x, edge ? 0 : wiggle.y - p->y) <= 98 * scale;
        v->bounce = v->close ? .36 : 0;
        v->boost = !v->close;
        if (v->close) {
            v->trick.active = p->swat = false;
            p->rest = 0;
        }
    }
    PetTarget *to = &active->target[slot];
    if (v->called || v->bounce > 0)
        *to = (PetTarget){.set=true, .hold=v->close, .anchor=v->close && v->called, .x=wiggle.x, .y=wiggle.y};
    if (v->trick.kind == FAST_LEAP && v->trick.active && v->trick.elapsed + 1e-8 >= pet_touchdown(v->trick.bounds))
        *to = (PetTarget){.set=true, .hold=true};
    if (enabled && !fired && !to->hold && (v->boost || (v->trick.active && v->trick.kind == FAST_LEAP)))
        to->finish = true;
    if (selecting && free) {
        if (v->bounce || v->boost || v->trick.active) to->finish = true;
        else active->pause_follow[slot] = true;
    }
    p->follow_speed = free ? (v->boost ? 570 : 195) : 0;
}

static void movement_pose(PetView *v, PetFrame *f, double dt, bool fired, bool parked) {
    bool rush = fired && v->called && !v->close && !(v->trick.active && v->trick.kind == FAST_LEAP);
    dt = pet_clamp(dt, 0, .08);
    if (!rush && !v->pet.moving) v->boost = false;
    v->sheet = SHEET_BASE;
    if (!fast_mode || v->pet.touch.state != PET_NONE || v->pet.touch.remaining) return;
    if (v->bounce > 0) {
        v->bounce = fmax(0, v->bounce - dt);
        double u = v->bounce / .36;
        f->y = round(fmax(v->pet.wy, f->y - 40 * scale * u * (1-u)));
        f->row = PET_IDLE;
    }
    bool roll = rush && v->trick.kind == FAST_BOX && g_random_int_range(0, 5) == 0;
    v->sheet = fast_pose(&v->trick, &v->pet, f, dt, scale, rush, roll, parked);
}

static void tick(void) {
    if (last_tick && controls_visible()) {
        last_tick = g_get_monotonic_time();
        return;
    }
    int x, y;
    GdkRectangle work;
    GdkDisplay *display = gtk_widget_get_display(group[0]->window);
    GdkSeat *seat = gdk_display_get_default_seat(display);
    GdkDevice *pointer = seat ? gdk_seat_get_pointer(seat) : NULL;
    if (!pointer) return;
    GdkModifierType state = 0;
    gdk_window_get_device_position(gdk_get_default_root_window(), pointer, &x, &y, &state);
    // Holds also work with a completely stationary pointer.
    if (pressed) {
        update_press(x, y, false);
        if (controls_visible()) return;
    }
    GdkMonitor *monitor = gdk_display_get_monitor_at_point(display, x, y);
    if (!monitor) return;
    gdk_monitor_get_workarea(monitor, &work);

    gint64 now = g_get_monotonic_time();
    double dt = last_tick ? (now - last_tick) / 1e6 : 0;
    if (!paused) group_clock += pet_clamp(dt, 0, 0.08);
    PetGroup active = {.count = count};
    unsigned parked = 0;
    bool held = pressed != NULL, eligible = false;
    for (int i = 0; i < count; ++i) {
        Pet *p = active.pets[i] = &group[i]->pet;
        held |= p->touch.dropped || p->touch.state != PET_NONE;
        eligible |= group[i]->trick.kind != FAST_NONE && !pet_parked(p) && !p->scene && !p->touch.remaining;
        if (!p->moving) parked |= 1u << i;
        active.partners[i] = partner_pet(group[i]);
        active.skip_aim[i] = ignore_clicks || !gtk_widget_get_visible(group[i]->window);
    }
    bool selecting = !held && (state & (GDK_BUTTON1_MASK | GDK_BUTTON2_MASK | GDK_BUTTON3_MASK));
    if (!gdk_rectangle_equal(&work, &last_work)) wiggle = (Wiggle){0};
    last_work = work;
    bool fired = pointer_wiggle(&wiggle, x, y, dt,
        fast_mode && eligible && !paused && !held && !selecting, parked);
    for (int i = 0; i < count; ++i) prepare_call(&active, i, fired, selecting);
    for (int i = 0; i < count; ++i) {
        PetView *view = group[i];
        PetFrame prev = view->frame;
        int old_sheet = view->sheet;
        bool hover = gtk_widget_get_visible(view->window) && view->silhouette &&
            cairo_region_contains_point(view->silhouette, x - prev.x, y - prev.y);
        bool single = view->pictures && view->pictures->len == 1;
        int rows = active_rows(view);
        PetFrame frame = pet_group_tick(&active, i, group_clock, dt,
            x, y, work.x, work.y, work.width, work.height, scale, edge, paused, single, hover);
        bool freeze = paused || active.pause_follow[i] || view->pet.group_pointer.held;
        frame = pet_look(&view->pet, frame, dt, x, y, scale, freeze, rows >= PET_TRACKING_ROWS);
        if (frame.desk && frame.row >= PET_SNACK && rows < PET_SOCIAL_ROWS) {
            frame.row = PET_WORK;
            frame.col = pet_work_col(&view->pet);
        }
        frame = pet_reaction_frame(&view->pet, frame, rows);
        movement_pose(view, &frame, freeze ? 0 : dt, fired, wiggle.parked & (1u << i));
        view->frame = frame;
        int effect = pet_effect(&view->pet);
        if (!last_tick || prev.x != frame.x || prev.y != frame.y)
            gtk_window_move(GTK_WINDOW(view->window), frame.x, frame.y);
        if (!last_tick || prev.left != frame.left || prev.lift != frame.lift || prev.bed != frame.bed ||
            prev.desk != frame.desk || prev.col != frame.col || prev.row != frame.row ||
            old_sheet != view->sheet || view->effect != effect)
            gtk_widget_queue_draw(view->window);
        view->effect = effect;
    }
    // Resolve both sides after ticking, regardless of which pet started a break.
    for (int i = 0; !picker && i < count; ++i) {
        PetView *view = group[i];
        bool hidden = view->pet.scene < 0;
        if (gtk_widget_get_visible(view->window) == hidden)
            gtk_widget_set_visible(view->window, !hidden);
    }
    last_tick = now;
}

static bool needs_ticks(void) {
    if (!paused || pressed) return true;
    for (int i = 0; i < count; ++i)
        if (pet_effect(&group[i]->pet) != -1) return true;
    return false;
}

static gboolean on_timer(gpointer data) {
    tick();
    if (needs_ticks()) return G_SOURCE_CONTINUE;
    timer = 0;
    return G_SOURCE_REMOVE;
}

static void refresh(void) {
    last_tick = 0;
    tick();
    if (!timer && needs_ticks()) timer = g_timeout_add(16, on_timer, NULL);
}

static void set_size(GtkCheckMenuItem *item, gpointer percent) {
    if (!gtk_check_menu_item_get_active(item)) return;
    scale = GPOINTER_TO_INT(percent) / 100.0;
    for (int i = 0; i < count; ++i)
        gtk_window_resize(GTK_WINDOW(group[i]->window), PET_WIDTH * scale, PET_HEIGHT * scale);
    refresh();
}

static void toggle_pause(GtkMenuItem *item, gpointer data) {
    if (!can_pause()) return;
    paused = !paused;
    gtk_menu_item_set_label(item, paused ? "Resume Chasing" : "Pause Chasing");
    refresh();
}

static void update_modes(void) {
    Pet *pet = &target->pet;
    gtk_widget_set_sensitive(pause_item, can_pause());
    gtk_widget_set_sensitive(sleep_item, !pet->stays_awake);
    gtk_menu_item_set_label(GTK_MENU_ITEM(sleep_item), pet->sleeping ? "Wake Up" : "Sleep Mode");
    gtk_menu_item_set_label(GTK_MENU_ITEM(work_item), pet->working ? "Stop Working" : "Working Mode");
}

static void toggle_mode(GtkMenuItem *item, gpointer data) {
    Pet *pet = &target->pet;
    if (GTK_WIDGET(item) == sleep_item && pet->stays_awake) return;
    if (GTK_WIDGET(item) == work_item) pet_work(pet, !pet->working);
    else pet_sleep(pet, !pet->sleeping);
    paused = false;
    gtk_menu_item_set_label(GTK_MENU_ITEM(pause_item), "Pause Chasing");
    update_modes();
    refresh();
}

static bool can_break(void) {
    return active_rows(target) >= PET_SOCIAL_ROWS && pet_can_break(&target->pet, partner_pet(target));
}

static void take_break(GtkMenuItem *item, gpointer data) {
    if (!can_break()) return;
    pet_request_break(&target->pet, partner_pet(target));
    paused = false;
    gtk_menu_item_set_label(GTK_MENU_ITEM(pause_item), "Pause Chasing");
    refresh();
}

static void toggle_fast(GtkCheckMenuItem *item, gpointer data) {
    fast_mode = gtk_check_menu_item_get_active(item);
    refresh();
}

static void toggle_edge(GtkCheckMenuItem *item, gpointer data) {
    edge = gtk_check_menu_item_get_active(item);
}

static void toggle_clicks(GtkCheckMenuItem *item, gpointer data) {
    ignore_clicks = gtk_check_menu_item_get_active(item);
    if (ignore_clicks) cancel_press();
    for (int i = 0; i < count; ++i) gtk_widget_queue_draw(group[i]->window);
}

static void report_error(const char *message) {
    GtkWidget *alert = gtk_message_dialog_new(picker ? GTK_WINDOW(picker) : NULL,
        GTK_DIALOG_MODAL, GTK_MESSAGE_ERROR, GTK_BUTTONS_CLOSE, "%s", message);
    gtk_dialog_run(GTK_DIALOG(alert));
    gtk_widget_destroy(alert);
}

static char *asset_path(const char *filename) {
    if (g_str_has_prefix(filename, "custom/") || g_str_equal(filename, "custom"))
        return g_build_filename(g_get_user_data_dir(), "miso", "pets", filename[6] ? filename+7 : NULL, NULL);
    g_autofree char *binary = g_file_read_link("/proc/self/exe", NULL);
    if (!binary) binary = g_find_program_in_path(executable);
    g_autofree char *dir = g_path_get_dirname(binary ? binary : executable);
    return g_build_filename(dir, "..", filename, NULL);
}

static bool sheet_size(int width, int height) {
    return width == CELL_W * PET_COLS &&
           (height == CELL_H * PET_ROWS || height == CELL_H * PET_TRACKING_ROWS ||
            height == CELL_H * PET_WORK_ROWS || height == CELL_H * PET_SOCIAL_ROWS ||
            height == CELL_H * PET_GREETING_ROWS);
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

static cairo_surface_t *load_strip(const char *name, int rows) {
    g_autofree char *file = asset_path(name);
    cairo_surface_t *sheet = cairo_image_surface_create_from_png(file);
    if (cairo_image_surface_get_width(sheet) == CELL_W*PET_COLS &&
        cairo_image_surface_get_height(sheet) == rows*CELL_H) return sheet;
    cairo_surface_destroy(sheet);
    return NULL;
}

static void set_character(PetView *v) {
    g_clear_pointer(&v->special, cairo_surface_destroy);
    g_clear_pointer(&v->chibi, cairo_surface_destroy);
    v->sheet = SHEET_BASE;
    v->trick = (FastState){0};
    v->bounce = 0;
    v->called = v->boost = false;
    for (unsigned i = 1; i < G_N_ELEMENTS(characters); ++i)
        if (!g_strcmp0(v->filename, characters[i])) v->trick.kind = i;
    if (v->trick.kind == FAST_RIDE && pet_asleep(&v->pet)) pet_sleep(&v->pet, false);
    v->pet.stays_awake = v->trick.kind == FAST_RIDE;
    switch (v->trick.kind) {
        case FAST_SKATE: v->special = load_strip("ittisak-skating.png", 3); break;
        case FAST_LEAP:
            v->special = load_strip("sardaar-persian.png", 3);
            v->chibi = load_strip("sardaar-chibi.png", 3);
            break;
        case FAST_BOX: v->special = load_strip("houfu-roll.png", 1); break;
        case FAST_RIDE: v->special = load_strip("nasser-start.png", 1); break;
        default: return;
    }
    if (!v->special || (v->trick.kind == FAST_LEAP && !v->chibi)) v->trick.kind = FAST_NONE;
}

static int find_pet(const char *filename) {
    for (int i = 0; i < count; ++i)
        if (!g_strcmp0(group[i]->filename, filename)) return i;
    return -1;
}

static void remove_view(int index) {
    PetView *view = group[index];
    if (view == pressed) cancel_press();
    unpair_view(view);
    if (target == view) target = index ? group[0] : NULL;
    if (view->window) gtk_widget_destroy(view->window);
    g_clear_pointer(&view->silhouette, cairo_region_destroy);
    g_clear_pointer(&view->atlas, cairo_surface_destroy);
    g_clear_pointer(&view->special, cairo_surface_destroy);
    g_clear_pointer(&view->chibi, cairo_surface_destroy);
    g_clear_pointer(&view->pictures, g_ptr_array_unref);
    g_free(view->filename);
    g_free(view);
    for (int i = index + 1; i < count; ++i) group[i - 1] = group[i];
    group[--count] = NULL;
}

static void select_sheet(cairo_surface_t *sheet, const char *filename) {
    PetView *primary = group[0];
    int index = find_pet(filename);
    if (index > 0) remove_view(index);
    g_clear_pointer(&primary->atlas, cairo_surface_destroy);
    g_clear_pointer(&primary->pictures, g_ptr_array_unref);
    primary->atlas = sheet;
    g_free(primary->filename);
    primary->filename = g_strdup(filename);
    set_character(primary);
    pair_view(primary);
    gtk_widget_queue_draw(primary->window);
}

static cairo_surface_t *load_atlas(const char *filename) {
    g_autofree char *file = asset_path(filename);
    cairo_surface_t *sheet = cairo_image_surface_create_from_png(file);
    if (!sheet_size(cairo_image_surface_get_width(sheet), cairo_image_surface_get_height(sheet))) {
        g_autofree char *message = g_strdup_printf("Missing or invalid sprite sheet at %s", file);
        if (group[0]->window) report_error(message);
        else g_printerr("%s\n", message);
        cairo_surface_destroy(sheet);
        return NULL;
    }
    return sheet;
}

static void choose_pet(GtkMenuItem *item, gpointer filename) {
    int index = find_pet(filename);
    if (index == 0) return;
    if (index > 0) {
        // Promote the existing window. Its motion, mode and artwork travel together.
        PetView *previous = group[0];
        group[0] = group[index];
        group[index] = previous;
    } else {
        if (!filename) return;
        cairo_surface_t *sheet = load_atlas(filename);
        if (!sheet) return;
        select_sheet(sheet, filename);
    }
    refresh();
}

static void add_companion(const char *filename) {
    if (!filename || count >= PET_LIMIT || find_pet(filename) >= 0) return;
    cairo_surface_t *sheet = load_atlas(filename);
    if (!sheet) return;
    PetView *extra = g_new0(PetView, 1);
    extra->atlas = sheet;
    extra->filename = g_strdup(filename);
    set_character(extra);
    pair_view(extra);
    make_window(extra, gtk_window_get_application(GTK_WINDOW(group[0]->window)));
    group[count++] = extra;
}

static void toggle_companion(GtkCheckMenuItem *item, gpointer filename) {
    int index = find_pet(filename);
    if (gtk_check_menu_item_get_active(item)) add_companion(filename);
    else if (index > 0) remove_view(index);
    refresh();
}

static void all_pets(GtkMenuItem *item, gpointer data) {
    g_autoptr(GList) items = gtk_container_get_children(GTK_CONTAINER(menu));
    for (GList *i = items; i; i = i->next) {
        const char *file = g_object_get_data(i->data, "sheet");
        if (file) add_companion(file);
    }
    refresh();
}

static void just_one(GtkMenuItem *item, gpointer data) {
    while (count > 1) remove_view(count - 1);
    refresh();
}

static gint compare_names(gconstpointer a, gconstpointer b) {
    g_autofree char *name_a = g_filename_display_basename(a);
    g_autofree char *name_b = g_filename_display_basename(b);
    g_autofree char *key_a = g_utf8_collate_key_for_filename(name_a, -1);
    g_autofree char *key_b = g_utf8_collate_key_for_filename(name_b, -1);
    return g_strcmp0(key_a, key_b);
}

static GtkWidget *preset(const char *label, char *filename, int position) {
    GtkWidget *item = gtk_menu_item_new_with_label(label);
    g_object_set_data_full(G_OBJECT(item), "sheet", filename, g_free);
    g_signal_connect(item, "activate", G_CALLBACK(choose_pet), filename);
    gtk_menu_shell_insert(GTK_MENU_SHELL(menu), item, position);
    gtk_widget_show(item);
    return item;
}

static void scan_presets(const char *folder, int *pos) {
    g_autofree char *path = asset_path(folder);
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
        preset(label, g_build_filename(folder, i->data, NULL), (*pos)++);
    }
    g_slist_free_full(names, g_free);
}

static void refresh_presets(void) {
    g_autoptr(GList) items = gtk_container_get_children(GTK_CONTAINER(menu));
    int pos = g_list_index(items, bear) + 1;
    for (GList *i = g_list_nth(items, pos); i && g_object_get_data(i->data, "sheet"); i = i->next)
        gtk_widget_destroy(i->data);

    scan_presets("pets", &pos);
    if (MISO_INSTALLED) scan_presets("custom", &pos);
}

static void companion_item(GtkWidget *main_menu, const char *label, const char *filename) {
    int index = find_pet(filename);
    GtkWidget *item = gtk_check_menu_item_new_with_label(label);
    gtk_check_menu_item_set_active(GTK_CHECK_MENU_ITEM(item), index >= 0);
    gtk_widget_set_sensitive(item, index != 0 && (count < PET_LIMIT || index > 0));
    char *file = g_strdup(filename);
    g_object_set_data_full(G_OBJECT(item), "sheet", file, g_free);
    g_signal_connect(item, "toggled", G_CALLBACK(toggle_companion), file);
    gtk_menu_shell_append(GTK_MENU_SHELL(pets), item);

    GtkWidget *choice = gtk_check_menu_item_new_with_label(label);
    gtk_check_menu_item_set_draw_as_radio(GTK_CHECK_MENU_ITEM(choice), TRUE);
    gtk_check_menu_item_set_active(GTK_CHECK_MENU_ITEM(choice), index == 0);
    gtk_widget_set_sensitive(choice, index != 0);
    char *name = g_strdup(filename);
    g_object_set_data_full(G_OBJECT(choice), "sheet", name, g_free);
    g_signal_connect(choice, "activate", G_CALLBACK(choose_pet), name);
    gtk_menu_shell_append(GTK_MENU_SHELL(main_menu), choice);
}

// The controls and the wheel share a single, freshly scanned checklist.
static void refresh_pets(void) {
    refresh_presets();
    g_autoptr(GList) old = gtk_container_get_children(GTK_CONTAINER(pets));
    for (GList *i = old; i; i = i->next) gtk_widget_destroy(i->data);
    GtkWidget *main_menu = gtk_menu_new();
    GtkWidget *promote = gtk_menu_item_new_with_label("Main Pet");
    gtk_menu_item_set_submenu(GTK_MENU_ITEM(promote), main_menu);
    gtk_menu_shell_append(GTK_MENU_SHELL(pets), promote);
    gtk_menu_shell_append(GTK_MENU_SHELL(pets), gtk_separator_menu_item_new());
    int available = count;
    if (find_pet(NULL) >= 0) companion_item(main_menu, "My Pictures", NULL);
    g_autoptr(GList) items = gtk_container_get_children(GTK_CONTAINER(menu));
    for (GList *i = items; i; i = i->next) {
        const char *file = g_object_get_data(i->data, "sheet");
        if (!file) continue;
        if (find_pet(file) < 0) ++available;
        companion_item(main_menu, gtk_menu_item_get_label(i->data), file);
    }
    gtk_menu_shell_append(GTK_MENU_SHELL(pets), gtk_separator_menu_item_new());
    if (available <= PET_LIMIT) {
        GtkWidget *all = gtk_menu_item_new_with_label("All Pets");
        gtk_widget_set_sensitive(all, count < available);
        g_signal_connect(all, "activate", G_CALLBACK(all_pets), NULL);
        gtk_menu_shell_append(GTK_MENU_SHELL(pets), all);
    }
    GtkWidget *one = gtk_menu_item_new_with_label("Just One Pet");
    gtk_widget_set_sensitive(one, count > 1);
    g_signal_connect(one, "activate", G_CALLBACK(just_one), NULL);
    gtk_menu_shell_append(GTK_MENU_SHELL(pets), one);
    gtk_widget_show_all(pets);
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

static gboolean save_cartoon(const char *source, GMappedFile *bytes, char **file, GError **error) {
    const char *folder = MISO_INSTALLED ? "custom" : "pets";
    g_autofree char *path = asset_path(folder);
    g_autofree char *base = cartoon_name(source);
    g_autofree char *name = NULL;
    if (g_mkdir_with_parents(path, 0700) < 0 && errno != EEXIST) goto failed;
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
    if (ok) *file = g_build_filename(folder, name, NULL);
    else unlinkat(dir, name, 0);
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
            "Choose a PNG sprite sheet 5120 pixels wide and 2560, 2304, 1792, 1536 or 1280 pixels tall.");
        return FALSE;
    }
    g_autoptr(GMappedFile) bytes = g_mapped_file_new_from_fd(fd, FALSE, error);
    close(fd);
    if (!bytes) return FALSE;
    g_autoptr(GInputStream) source = g_memory_input_stream_new_from_data(
        g_mapped_file_get_contents(bytes), g_mapped_file_get_length(bytes), NULL);
    cairo_surface_t *sheet = cairo_image_surface_create_from_png_stream(read_png, source);
    g_autofree char *filename = NULL;
    if (!sheet_size(cairo_image_surface_get_width(sheet), cairo_image_surface_get_height(sheet))) {
        g_set_error_literal(error, G_FILE_ERROR, G_FILE_ERROR_INVAL, "This cartoon PNG is damaged.");
    } else if (save_cartoon(path, bytes, &filename, error)) {
        select_sheet(sheet, filename);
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
    select_sheet(NULL, NULL);
    group[0]->pictures = g_steal_pointer(&frames);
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
    refresh();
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
        "Choose a PNG character sheet with 5, 6, 7, 9 or 10 rows." :
        "Pick one PNG or JPG, or up to 16 right-facing frames in filename order."));
    for (int i = 0; i < count; ++i) gtk_widget_hide(group[i]->window);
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

static void open_race(GtkMenuItem *item, gpointer data) {
    g_autoptr(GError) error = NULL;
    if (!gtk_show_uri_on_window(NULL, "https://houfu72.com/miso-desktop-pet/Pocket/",
                                gtk_get_current_event_time(), &error))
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

#include "updates.h"

// GtkStatusIcon works with classic XEmbed trays. Launching Miso again calls
// the same menu through GtkApplication, including on desktops without a tray.
G_GNUC_BEGIN_IGNORE_DEPRECATIONS
static void open_menu(GtkStatusIcon *icon, guint button, guint time, gpointer data) {
    if (picker) gtk_window_present(GTK_WINDOW(picker));
    else if (!controls_visible()) {
        cancel_press();
        target = data ? data : group[0];
        update_modes();
        refresh_pets();
        gtk_widget_set_visible(break_item, can_break());
        gtk_menu_popup(GTK_MENU(menu), NULL, NULL, NULL, NULL, button, time);
    }
}

static void tray_clicked(GtkStatusIcon *icon, gpointer data) {
    open_menu(icon, 0, gtk_get_current_event_time(), NULL);
}

// The shared atlas still supplies seven upright icons, including mode changes.
// The Linux wheel arranges these and Race at 45-degree intervals around Close.
enum { WHEEL_RACE = WHEEL_SECTORS };
static const int wheel_order[] = {
    WHEEL_WORK, WHEEL_SLEEP, WHEEL_SHOTS, WHEEL_MORE,
    WHEEL_RACE, WHEEL_QUIT, WHEEL_PETS, WHEEL_EXTRA
};
enum { WEDGE_COUNT = G_N_ELEMENTS(wheel_order) };

static int wheel_action(double x, double y) {
    double dx = x - WHEEL_SIZE / 2, up = WHEEL_SIZE / 2 - y;
    double radius = hypot(dx, up);
    if (!(radius >= 46 && radius <= 142)) return -1;
    double position = atan2(dx, up) * WEDGE_COUNT / (2 * G_PI);
    int nearest = (int)floor(position + .5);
    int action = wheel_order[(nearest + WEDGE_COUNT) % WEDGE_COUNT];
    // Keep the existing inactive rim on Quit.
    if (action == WHEEL_QUIT && (fabs(position - nearest) > .455 || radius < 53 || radius > 138))
        return -1;
    return action;
}

static void wheel_color(cairo_t *cr, unsigned rgb) {
    cairo_set_source_rgb(cr, (rgb >> 16) / 255., ((rgb >> 8) & 255) / 255., (rgb & 255) / 255.);
}

static void paint_race(cairo_t *cr, bool hover) {
    cairo_set_line_cap(cr, CAIRO_LINE_CAP_ROUND);
    cairo_set_line_width(cr, 3);
    wheel_color(cr, hover ? 0xffdc63 : 0x223641);
    cairo_move_to(cr, -12, -24); cairo_line_to(cr, -12, 6);
    cairo_stroke(cr);
    cairo_rectangle(cr, -12, -23, 26, 18);
    cairo_set_source_rgb(cr, 1, 1, 1);
    cairo_fill_preserve(cr);
    wheel_color(cr, 0x223641);
    cairo_set_line_width(cr, 1.8);
    cairo_stroke(cr);
    for (int y = 0; y < 3; ++y)
        for (int x = y % 2; x < 4; x += 2)
            cairo_rectangle(cr, -12 + x * 6.5, -23 + y * 6, 6.5, 6);
    cairo_fill(cr);
    wheel_color(cr, hover ? 0xfffdf4 : 0x223641);
    g_autoptr(PangoLayout) text = pango_cairo_create_layout(cr);
    PangoFontDescription *font = pango_font_description_from_string("Avenir Next, Sans Heavy");
    pango_font_description_set_absolute_size(font, 14.5 * PANGO_SCALE);
    pango_layout_set_font_description(text, font);
    pango_font_description_free(font);
    pango_layout_set_text(text, "Race", -1);
    int w, h;
    pango_layout_get_pixel_size(text, &w, &h);
    cairo_move_to(cr, -w / 2., 17 - h / 2.);
    pango_cairo_show_layout(cr, text);
}

static void paint_wedge(cairo_t *cr, int i, int row, int col) {
    const unsigned colors[] = {
        0xffe4a7, 0xe2dcfb, 0xc3efe2, 0xe3eced, 0xffd3d6, 0xffcfb7, 0xcbe7fa, 0xffdc63
    };
    int action = wheel_order[i];
    bool hover = action == sector;
    double angle = i * 2 * G_PI / WEDGE_COUNT - G_PI_2;
    double half = G_PI / WEDGE_COUNT;
    cairo_save(cr);
    cairo_new_path(cr);
    cairo_arc(cr, 0, 0, 138, angle - half + .026, angle + half - .026);
    cairo_arc_negative(cr, 0, 0, 49, angle + half - .07, angle - half + .07);
    cairo_close_path(cr);
    wheel_color(cr, hover ? (action == WHEEL_QUIT ? 0xac3544 : 0x225858) : colors[action]);
    cairo_set_line_join(cr, CAIRO_LINE_JOIN_ROUND);
    cairo_set_line_width(cr, 4);
    cairo_stroke_preserve(cr);
    cairo_fill_preserve(cr);
    cairo_clip(cr);
    cairo_translate(cr, round(102 * cos(angle)), round(102 * sin(angle)));
    if (action == WHEEL_RACE) {
        paint_race(cr, hover);
    } else {
        // Move the old artwork without rotating its text. Clip away all
        // original dividing lines before compositing it on the new wedge.
        double source = action * 2 * G_PI / WHEEL_SECTORS - G_PI_2;
        double inset = G_PI / WHEEL_SECTORS - .055;
        // Leave the longer Stop work label clear of the narrower dividers.
        if (action == WHEEL_WORK && target->pet.working) cairo_scale(cr, .94, .94);
        cairo_translate(cr, -round(99 * cos(source)), -round(99 * sin(source)));
        cairo_arc(cr, 0, 0, 136, source - inset, source + inset);
        cairo_arc_negative(cr, 0, 0, 55, source + inset, source - inset);
        cairo_clip(cr);
        cairo_scale(cr, .5, .5);
        cairo_set_source_surface(cr, wheel_art, -WHEEL_SIZE * (2 * col + 1), -WHEEL_SIZE * (2 * row + 1));
        cairo_paint(cr);
    }
    cairo_restore(cr);
}

static gboolean draw_wheel(GtkWidget *widget, cairo_t *cr, gpointer data) {
    if (!wheel_art) return FALSE;
    int row = wheel_tile(target->pet.working, target->pet.sleeping, can_break());
    int col = sector == WHEEL_RACE ? 0 : sector + 1;
    // Preserve the original center Close button, outline and drop shadow.
    cairo_save(cr);
    cairo_set_operator(cr, CAIRO_OPERATOR_SOURCE);
    cairo_scale(cr, .5, .5);
    cairo_set_source_surface(cr, wheel_art, -2 * WHEEL_SIZE * col, -2 * WHEEL_SIZE * row);
    cairo_paint(cr);
    cairo_restore(cr);
    cairo_save(cr);
    cairo_translate(cr, WHEEL_SIZE / 2, WHEEL_SIZE / 2);
    wheel_color(cr, 0xfffdf4);
    cairo_arc(cr, 0, 0, 141, 0, 2 * G_PI);
    cairo_arc_negative(cr, 0, 0, 45, 2 * G_PI, 0);
    cairo_fill(cr);
    for (int i = 0; i < WEDGE_COUNT; ++i) paint_wedge(cr, i, row, col);
    cairo_restore(cr);
    return TRUE;
}

static void dismiss_wheel(void) {
    if (!wheel_art) return;
    g_clear_pointer(&wheel_art, cairo_surface_destroy);
    if (gtk_widget_has_grab(wheel)) {
        gtk_grab_remove(wheel);
        gdk_seat_ungrab(gdk_display_get_default_seat(gtk_widget_get_display(wheel)));
    }
    gtk_widget_hide(wheel);
}

static gboolean wheel_event(GtkWidget *widget, GdkEvent *event, gpointer data) {
    if (!wheel_art) return FALSE;
    // The release that completes the hold can land on a wedge near a
    // display edge. Only a separate button press may choose an action.
    if (event->type == GDK_BUTTON_RELEASE) return TRUE;
    if (event->type == GDK_MOTION_NOTIFY) {
        int hit = wheel_action(event->motion.x, event->motion.y);
        if (sector != hit) {
            sector = hit;
            gtk_widget_queue_draw(wheel);
        }
    } else if (event->type == GDK_BUTTON_PRESS) {
        GdkEventButton *button = &event->button;
        int hit = button->button == GDK_BUTTON_PRIMARY ? wheel_action(button->x, button->y) : -1;
        // Release both grabs before a native menu takes over.
        dismiss_wheel();
        switch (hit) {
            case WHEEL_RACE: open_race(NULL, NULL); break;
            case WHEEL_WORK: toggle_mode(GTK_MENU_ITEM(work_item), NULL); break;
            case WHEEL_SLEEP: toggle_mode(GTK_MENU_ITEM(sleep_item), NULL); break;
            case WHEEL_SHOTS: show_history(NULL, NULL); break;
            case WHEEL_MORE: open_menu(NULL, button->button, button->time, target); break;
            case WHEEL_QUIT:
                g_application_quit(G_APPLICATION(gtk_window_get_application(GTK_WINDOW(target->window))));
                break;
            case WHEEL_PETS:
                refresh_pets();
                gtk_menu_popup_at_pointer(GTK_MENU(pets), event);
                break;
            case WHEEL_EXTRA:
                if (can_break()) take_break(NULL, NULL);
                else gtk_menu_popup_at_pointer(GTK_MENU(sizes), event);
                break;
        }
    } else if (event->type == GDK_KEY_PRESS && gdk_keyval_to_lower(event->key.keyval) == GDK_KEY_r &&
               !(event->key.state & (GDK_CONTROL_MASK | GDK_MOD1_MASK | GDK_SUPER_MASK))) {
        dismiss_wheel();
        open_race(NULL, NULL);
    } else if ((event->type == GDK_KEY_PRESS && event->key.keyval == GDK_KEY_Escape) ||
               (event->type == GDK_FOCUS_CHANGE && !event->focus_change.in) ||
               event->type == GDK_GRAB_BROKEN) {
        dismiss_wheel();
    } else return FALSE;
    return TRUE;
}

static void open_wheel(PetView *view, double px, double py) {
    if (controls_visible()) return;
    target = view;
    GdkDisplay *display = gtk_widget_get_display(target->window);
    GdkMonitor *monitor = gdk_display_get_monitor_at_point(display, px, py);
    GdkSeat *seat = gdk_display_get_default_seat(display);
    if (!monitor || !seat) return;
    g_autofree char *file = asset_path("wheel.png");
    wheel_art = cairo_image_surface_create_from_png(file);
    if (cairo_image_surface_get_width(wheel_art) != WHEEL_COLS * 2 * WHEEL_SIZE ||
        cairo_image_surface_get_height(wheel_art) != WHEEL_ROWS * 2 * WHEEL_SIZE) {
        g_clear_pointer(&wheel_art, cairo_surface_destroy);
        g_printerr("Missing or invalid wheel at %s\n", file);
        open_menu(NULL, 0, GDK_CURRENT_TIME, target);
        return;
    }
    GdkRectangle area;
    gdk_monitor_get_workarea(monitor, &area);
    int x = area.x + CLAMP((int)px - area.x - WHEEL_SIZE / 2, 0, MAX(0, area.width - WHEEL_SIZE));
    int y = area.y + CLAMP((int)py - area.y - WHEEL_SIZE / 2, 0, MAX(0, area.height - WHEEL_SIZE));
    sector = wheel_action(px - x, py - y);
    gtk_window_move(GTK_WINDOW(wheel), x, y);
    gtk_widget_show(wheel);
    // Owner events off routes outside clicks and Escape to the popup.
    if (gdk_seat_grab(seat, gtk_widget_get_window(wheel),
                      GDK_SEAT_CAPABILITY_POINTER | GDK_SEAT_CAPABILITY_KEYBOARD,
                      FALSE, NULL, NULL, NULL, NULL) == GDK_GRAB_SUCCESS)
        gtk_grab_add(wheel);
    else dismiss_wheel();
}

static gboolean pet_event(GtkWidget *widget, GdkEvent *event, gpointer data) {
    PetView *view = data;
    if (pressed == view && (event->type == GDK_GRAB_BROKEN || event->type == GDK_UNMAP)) {
        cancel_press();
        return FALSE;
    }
    if (ignore_clicks) return FALSE;
    if (event->type == GDK_BUTTON_PRESS) {
        if (controls_visible()) return FALSE;
        GdkEventButton *button = &event->button;
        if (button->button == GDK_BUTTON_SECONDARY) {
            open_menu(NULL, button->button, button->time, view);
        } else if (button->button == GDK_BUTTON_PRIMARY) {
            cancel_press();
            pressed = view;
            if (view->trick.active) {
                view->pet.x = view->frame.x + PET_WIDTH * scale / 2;
                view->pet.y = view->frame.y + PET_HEIGHT * scale / 2;
            }
            pet_press_begin(&view->pet, g_get_monotonic_time() / 1e6, button->x_root, button->y_root);
            refresh();
        }
    } else if (pressed == view && event->type == GDK_MOTION_NOTIFY) {
        update_press(event->motion.x_root, event->motion.y_root, false);
    } else if (pressed == view && event->type == GDK_BUTTON_RELEASE &&
               event->button.button == GDK_BUTTON_PRIMARY) {
        update_press(event->button.x_root, event->button.y_root, true);
        if (!controls_visible()) refresh();
    } else return FALSE;
    return TRUE;
}

static void make_controls(GtkApplication *app) {
    wheel = gtk_window_new(GTK_WINDOW_POPUP);
    gtk_window_set_default_size(GTK_WINDOW(wheel), WHEEL_SIZE, WHEEL_SIZE);
    gtk_widget_set_visual(wheel, gtk_widget_get_visual(group[0]->window));
    gtk_widget_set_app_paintable(wheel, TRUE);
    gtk_widget_add_events(wheel, GDK_BUTTON_PRESS_MASK | GDK_BUTTON_RELEASE_MASK | GDK_POINTER_MOTION_MASK |
                                GDK_KEY_PRESS_MASK | GDK_FOCUS_CHANGE_MASK);
    g_signal_connect(wheel, "draw", G_CALLBACK(draw_wheel), NULL);
    g_signal_connect(wheel, "event", G_CALLBACK(wheel_event), NULL);
    pets = gtk_menu_new();
    history = gtk_menu_new();
    menu = gtk_menu_new();
    pause_item = append(gtk_menu_item_new_with_label("Pause Chasing"));
    g_signal_connect(pause_item, "activate", G_CALLBACK(toggle_pause), NULL);
    sleep_item = append(gtk_menu_item_new_with_label("Sleep Mode"));
    g_signal_connect(sleep_item, "activate", G_CALLBACK(toggle_mode), NULL);
    work_item = append(gtk_menu_item_new_with_label("Working Mode"));
    g_signal_connect(work_item, "activate", G_CALLBACK(toggle_mode), NULL);
    break_item = append(gtk_menu_item_new_with_label("Take a Break Together"));
    g_signal_connect(break_item, "activate", G_CALLBACK(take_break), NULL);
    GtkWidget *race = append(gtk_menu_item_new_with_label("Race (Beat Sprint)"));
    gtk_widget_set_tooltip_text(race, "Open Beat Sprint in your browser");
    g_signal_connect(race, "activate", G_CALLBACK(open_race), NULL);
    GtkWidget *fast = append(gtk_check_menu_item_new_with_label("Fast Mode"));
    gtk_check_menu_item_set_active(GTK_CHECK_MENU_ITEM(fast), fast_mode);
    g_signal_connect(fast, "toggled", G_CALLBACK(toggle_fast), NULL);
    GtkWidget *bottom = append(gtk_check_menu_item_new_with_label("Stay Along Bottom Edge"));
    g_signal_connect(bottom, "toggled", G_CALLBACK(toggle_edge), NULL);
    GtkWidget *ignore = append(gtk_check_menu_item_new_with_label("Ignore Pet Clicks"));
    g_signal_connect(ignore, "toggled", G_CALLBACK(toggle_clicks), NULL);
    GtkWidget *size = append(gtk_menu_item_new_with_label("Size"));
    sizes = gtk_menu_new();
    gtk_menu_item_set_submenu(GTK_MENU_ITEM(size), sizes);
    GSList *radios = NULL;
    const int percents[] = {75, 100, 150};
    for (guint i = 0; i < G_N_ELEMENTS(percents); ++i) {
        int percent = percents[i];
        g_autofree char *label = g_strdup_printf("%d%%", percent);
        GtkWidget *item = gtk_radio_menu_item_new_with_label(radios, label);
        gtk_menu_shell_append(GTK_MENU_SHELL(sizes), item);
        radios = gtk_radio_menu_item_get_group(GTK_RADIO_MENU_ITEM(item));
        gtk_check_menu_item_set_active(GTK_CHECK_MENU_ITEM(item), percent == 100);
        g_signal_connect(item, "toggled", G_CALLBACK(set_size), GINT_TO_POINTER(percent));
    }
    append(gtk_separator_menu_item_new());
    GtkWidget *companions = append(gtk_menu_item_new_with_label("Companions"));
    gtk_menu_item_set_submenu(GTK_MENU_ITEM(companions), pets);
    preset("Miso the Cat", g_strdup("miso.png"), -1);
    bear = preset("Maple the Bear", g_strdup("bear.png"), -1);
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
    if (!smoke_test) setup_updates();
    append(gtk_separator_menu_item_new());
    GtkWidget *quit = append(gtk_menu_item_new_with_label("Quit Miso"));
    g_signal_connect_swapped(quit, "activate", G_CALLBACK(g_application_quit), app);
    gtk_widget_show_all(menu);

    g_autoptr(GdkPixbuf) icon = gdk_pixbuf_get_from_surface(group[0]->atlas, 0, 0, CELL_W, CELL_H);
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
        x->xproperty.atom == gdk_x11_get_xatom_by_name("_NET_ACTIVE_WINDOW")) {
        dismiss_wheel();
        if (!controls_visible()) {
            for (int i = 0; i < count; ++i)
                if (gtk_widget_get_mapped(group[i]->window))
                    gdk_window_raise(gtk_widget_get_window(group[i]->window));
        }
    }
    return GDK_FILTER_CONTINUE;
}
#endif

static void make_window(PetView *view, GtkApplication *app) {
    view->effect = -1;
    // A managed, borderless window still gets a frame on some X11 desktops.
    // That frame eats clicks even when its child has an empty input region.
    GtkWidget *window = view->window = gtk_window_new(GTK_WINDOW_POPUP);
    gtk_window_set_application(GTK_WINDOW(window), app);
    gtk_window_set_type_hint(GTK_WINDOW(window), GDK_WINDOW_TYPE_HINT_DND);
    gtk_window_set_accept_focus(GTK_WINDOW(window), FALSE);
    gtk_window_set_focus_on_map(GTK_WINDOW(window), FALSE);
    gtk_window_set_default_size(GTK_WINDOW(window), PET_WIDTH * scale, PET_HEIGHT * scale);
    gtk_widget_set_visual(window, gdk_screen_get_rgba_visual(gdk_screen_get_default()));
    gtk_widget_set_app_paintable(window, TRUE);
    gtk_widget_add_events(window, GDK_BUTTON_PRESS_MASK | GDK_BUTTON_RELEASE_MASK | GDK_BUTTON1_MOTION_MASK);
    gtk_widget_realize(window);
    cairo_region_t *empty = cairo_region_create();
    gtk_widget_input_shape_combine_region(window, empty);
    cairo_region_destroy(empty);
    g_signal_connect(window, "draw", G_CALLBACK(draw), view);
    g_signal_connect(window, "event", G_CALLBACK(pet_event), view);
}

// Exercise the packaged binary on an isolated, composited X server.
// No preferences, update checks, user files or synthetic mouse events.
static gboolean verify_release(gpointer app) {
    bool valid = wiggle_test() && gtk_widget_get_mapped(group[0]->window);
    valid &= wheel_action(150, 150) == -1 && wheel_action(150, 170) == -1 &&
             wheel_action(150, 250) == WHEEL_RACE && wheel_action(150, 293) == -1;
    for (int i = 0; i < WEDGE_COUNT; ++i) {
        for (int offset = -20; offset <= 20; offset += 20) {
            double a = (i * 45 + offset) * G_PI / 180;
            valid &= wheel_action(150 + 100 * sin(a), 150 - 100 * cos(a)) == wheel_order[i];
        }
    }
    refresh_presets();
    g_autoptr(GList) items = gtk_container_get_children(GTK_CONTAINER(menu));
    int sheets = 0;
    for (GList *i = items; i; i = i->next) {
        const char *name = g_object_get_data(i->data, "sheet");
        if (name) ++sheets;
    }
    valid &= sheets == 7;
    for (unsigned i = 0; i < G_N_ELEMENTS(characters); ++i) {
        const char *name = i ? characters[i] : "bear.png";
        g_autofree char *file = asset_path(name);
        if (!valid_sheet(file)) { valid = false; continue; }
        choose_pet(NULL, (gpointer)name);
        PetView *v = group[0];
        valid &= !g_strcmp0(v->filename, name) && v->trick.kind == i;
        valid &= v->pet.stays_awake == (i == FAST_RIDE);
        if (!i) continue;
        for (int roll = 0; roll <= (i == FAST_BOX); ++roll) {
            FastState state = {.kind=i};
            Pet copy = v->pet;
            copy.moving = false;
            for (int tick = 0; tick < 130; ++tick) {
                PetFrame frame = {.row=PET_IDLE};
                int art = fast_pose(&state, &copy, &frame, 1./60, 1, tick == 0, roll, true);
                cairo_surface_t *surface = art == SHEET_SPECIAL ? v->special :
                                           art == SHEET_CHIBI ? v->chibi : v->atlas;
                valid &= surface && frame.row >= 0 && frame.row < cairo_image_surface_get_height(surface)/CELL_H &&
                         frame.col >= 0 && frame.col < PET_COLS;
            }
            valid &= !state.active;
        }
    }
    startup_error = !valid;
    g_print("Miso X11, seven characters and Fast Mode %s\n", valid ? "passed" : "failed");
    g_application_quit(G_APPLICATION(app));
    return G_SOURCE_REMOVE;
}

static void activate(GtkApplication *app, gpointer data) {
    if (count) {
        open_menu(NULL, 0, GDK_CURRENT_TIME, NULL);
        return;
    }
    GdkScreen *screen = gdk_screen_get_default();
    GdkVisual *rgba = gdk_screen_get_rgba_visual(screen);
    if (!rgba || !gdk_screen_is_composited(screen) ||
        !gdk_display_supports_input_shapes(gdk_display_get_default())) {
        const char *message = "Miso needs an X11 compositor with transparency and click-through support.";
        if (MISO_INSTALLED && !smoke_test) report_error(message);
        else g_printerr("%s\n", message);
        startup_error = 1;
        return;
    }
    target = group[count++] = g_new0(PetView, 1);
    target->atlas = load_atlas("miso.png");
    if (!target->atlas) {
        startup_error = 1;
        return;
    }
    target->filename = g_strdup("miso.png");
    g_autofree char *bed_file = asset_path("bed.png");
    bed = cairo_image_surface_create_from_png(bed_file);
    if (cairo_image_surface_get_width(bed) != CELL_W || cairo_image_surface_get_height(bed) != CELL_H) {
        g_printerr("Missing or invalid bed at %s\n", bed_file);
        startup_error = 1;
        return;
    }
    g_autofree char *work_file = asset_path("work.png");
    desk = cairo_image_surface_create_from_png(work_file);
    if (cairo_image_surface_get_width(desk) != CELL_W * PET_COLS ||
        cairo_image_surface_get_height(desk) != CELL_H) {
        g_printerr("Missing or invalid desk at %s\n", work_file);
        startup_error = 1;
        return;
    }

    g_autofree char *effect_file = asset_path("affection.png");
    affection = cairo_image_surface_create_from_png(effect_file);
    if (cairo_image_surface_get_width(affection) != CELL_W * PET_EFFECT_COLS ||
        cairo_image_surface_get_height(affection) != CELL_H * PET_EFFECT_ROWS) {
        g_printerr("Missing or invalid affection artwork at %s\n", effect_file);
        startup_error = 1;
        return;
    }
    make_window(target, app);
    make_controls(app);
#ifdef GDK_WINDOWING_X11
    GdkWindow *root = gdk_get_default_root_window();
    gdk_window_set_events(root, gdk_window_get_events(root) | GDK_PROPERTY_CHANGE_MASK);
    gdk_window_add_filter(root, on_root_event, NULL);
#endif
    refresh();
    if (smoke_test) g_timeout_add(100, verify_release, app);
}

int main(int argc, char **argv) {
    executable = argv[0];
    if (argc == 2 && !strcmp(argv[1], "--smoke-test")) {
        smoke_test = true;
        argv[--argc] = NULL;
    }
    g_set_application_name("Miso");
    bool wayland = g_strcmp0(g_getenv("XDG_SESSION_TYPE"), "wayland") == 0;
    if (!wayland) gdk_set_allowed_backends("x11");
    if (!gtk_init_check(&argc, &argv)) {
        g_printerr("Miso needs a graphical Xorg session.\n");
        return 1;
    }
    if (wayland) {
        const char *message = "Miso needs Xorg for global pointer tracking. Choose an X11 session at sign-in.";
        if (MISO_INSTALLED && !smoke_test) report_error(message);
        else g_printerr("%s\n", message);
        return 1;
    }
    g_autoptr(GtkApplication) app = gtk_application_new("io.github.houfu0702.Miso", 0);
    g_signal_connect(app, "activate", G_CALLBACK(activate), NULL);
    int status = g_application_run(G_APPLICATION(app), argc, argv);
    if (timer) g_source_remove(timer);
    stop_updates();
    dismiss_wheel();
    g_clear_object(&tray);
    while (count) remove_view(count - 1);
    if (bed) cairo_surface_destroy(bed);
    if (desk) cairo_surface_destroy(desk);
    if (affection) cairo_surface_destroy(affection);
    return startup_error ? startup_error : status;
}
