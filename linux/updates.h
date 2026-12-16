#ifndef MISO_UPDATES_H
#define MISO_UPDATES_H

// The Python helper compares releases. Treat its output only as a status or
// version number. The browser destination is fixed here, never in the response.
enum { UPDATE_DAY = 24 * 60 * 60 };
static struct {
    GKeyFile *prefs;
    char *file, *result;
    GtkWidget *automatic, *dialog;
    GSubprocess *process;
    guint timer, notice;
    bool manual;
} updates;

static char *update_result(GBytes *bytes) {
    gsize size;
    const char *text = g_bytes_get_data(bytes, &size);
    if (!size || size > 22 || memchr(text, 0, size)) return NULL;
    if (text[size - 1] == '\n') --size;
    g_autofree char *value = g_strndup(text, size);
    if (g_str_equal(value, "current") ||
        g_regex_match_simple("\\Av[0-9]{1,6}(?:\\.[0-9]{1,6}){2}\\z", value, G_REGEX_RAW, 0))
        return g_steal_pointer(&value);
    return NULL;
}

static bool automatic_updates(void) {
    return gtk_check_menu_item_get_active(GTK_CHECK_MENU_ITEM(updates.automatic));
}

static bool save_updates(void) {
    g_autofree char *dir = g_path_get_dirname(updates.file);
    return !g_mkdir_with_parents(dir, 0700) && g_key_file_save_to_file(updates.prefs, updates.file, NULL);
}

static void release_response(GtkDialog *dialog, int response, gpointer data) {
    const char *tag = g_object_get_data(G_OBJECT(dialog), "release");
    if (response == GTK_RESPONSE_ACCEPT && tag) {
        g_autofree char *uri = g_strconcat(
            "https://github.com/chf-NewStart/miso-desktop-pet/releases/tag/", tag, NULL);
        g_autoptr(GError) error = NULL;
        if (!gtk_show_uri_on_window(GTK_WINDOW(dialog), uri, gtk_get_current_event_time(), &error))
            report_error(error->message);
    }
    updates.dialog = NULL;
    gtk_widget_destroy(GTK_WIDGET(dialog));
}

static gboolean show_update(gpointer data) {
    // Avoid stealing a grab from a menu, the wheel or a file picker.
    if (controls_visible() || gtk_grab_get_current()) return G_SOURCE_CONTINUE;
    updates.notice = 0;
    bool manual = updates.manual;
    updates.manual = false;
    g_autofree char *result = g_steal_pointer(&updates.result);
    bool available = result && result[0] == 'v';
    g_autofree char *notified = g_key_file_get_string(updates.prefs, "updates", "notified", NULL);
    if (!manual && (!automatic_updates() || !available || !g_strcmp0(result, notified)))
        return G_SOURCE_REMOVE;

    g_autofree char *message = available ? g_strdup_printf("Miso %s is available.", result) :
        g_strdup(result ? "Miso is up to date." : "Couldn’t check for updates.");
    GtkWidget *dialog = gtk_message_dialog_new(NULL, 0, result ? GTK_MESSAGE_INFO : GTK_MESSAGE_WARNING,
        available ? GTK_BUTTONS_NONE : GTK_BUTTONS_CLOSE, "%s", message);
    updates.dialog = dialog;
    gtk_window_set_title(GTK_WINDOW(dialog), "Miso Updates");
    gtk_window_set_focus_on_map(GTK_WINDOW(dialog), manual);
    if (available) {
        gtk_message_dialog_format_secondary_text(GTK_MESSAGE_DIALOG(dialog),
            "View the release on GitHub and choose when to install it.");
        gtk_dialog_add_buttons(GTK_DIALOG(dialog), "Later", GTK_RESPONSE_CANCEL,
                               "View Release", GTK_RESPONSE_ACCEPT, NULL);
        gtk_dialog_set_default_response(GTK_DIALOG(dialog), GTK_RESPONSE_CANCEL);
        g_key_file_set_string(updates.prefs, "updates", "notified", result);
        save_updates();
        g_object_set_data_full(G_OBJECT(dialog), "release", g_steal_pointer(&result), g_free);
    } else if (!result) {
        gtk_message_dialog_format_secondary_text(GTK_MESSAGE_DIALOG(dialog),
            "Check your connection and make sure Python 3 is installed, then try again.");
    }
    g_signal_connect(dialog, "response", G_CALLBACK(release_response), NULL);
    gtk_widget_show(dialog);
    return G_SOURCE_REMOVE;
}

static void update_finished(GObject *source, GAsyncResult *res, gpointer data) {
    g_autoptr(GBytes) output = NULL;
    if (source && g_subprocess_communicate_finish(G_SUBPROCESS(source), res, &output, NULL, NULL) &&
        g_subprocess_get_successful(G_SUBPROCESS(source)))
        updates.result = update_result(output);
    g_clear_object(&updates.process);
    if (updates.result) {
        g_key_file_set_int64(updates.prefs, "updates", "last-success", g_get_real_time() / G_USEC_PER_SEC);
        save_updates();
    }
    updates.notice = g_timeout_add(250, show_update, NULL);
}

static void check_updates(GtkMenuItem *item, gpointer data) {
    if (updates.dialog) {
        if (item) gtk_window_present(GTK_WINDOW(updates.dialog));
        return;
    }
    // A manual request can use an automatic check already in flight.
    if (item) updates.manual = true;
    if (updates.process || updates.notice) return;
    g_autofree char *script = asset_path("linux/updates.py");
    updates.process = g_subprocess_new(G_SUBPROCESS_FLAGS_STDOUT_PIPE | G_SUBPROCESS_FLAGS_STDERR_SILENCE,
                                       NULL, "python3", script, NULL);
    if (updates.process)
        g_subprocess_communicate_async(updates.process, NULL, NULL, update_finished, NULL);
    else update_finished(NULL, NULL, NULL);
}

static gboolean schedule_updates(gpointer data) {
    updates.timer = 0;
    if (!automatic_updates()) return G_SOURCE_REMOVE;
    gint64 last = g_key_file_get_int64(updates.prefs, "updates", "last-success", NULL);
    gint64 now = g_get_real_time() / G_USEC_PER_SEC;
    guint delay = UPDATE_DAY;
    if (last <= now - UPDATE_DAY || last > now) check_updates(NULL, NULL);
    else delay -= now - last;
    updates.timer = g_timeout_add_seconds(delay, schedule_updates, NULL);
    return G_SOURCE_REMOVE;
}

static void toggle_updates(GtkCheckMenuItem *item, gpointer data) {
    if (!automatic_updates() && updates.process && !updates.manual)
        g_subprocess_force_exit(updates.process);
    g_key_file_set_boolean(updates.prefs, "updates", "disabled", !automatic_updates());
    if (!save_updates()) report_error("This update preference could only be changed for this session.");
    if (updates.timer) g_source_remove(updates.timer);
    schedule_updates(NULL);
}

static void setup_updates(void) {
    updates.file = g_build_filename(g_get_user_config_dir(), "miso", "updates.ini", NULL);
    updates.prefs = g_key_file_new();
    g_key_file_load_from_file(updates.prefs, updates.file, G_KEY_FILE_NONE, NULL);
    GtkWidget *check = append(gtk_menu_item_new_with_label("Check for Updates…"));
    g_signal_connect(check, "activate", G_CALLBACK(check_updates), NULL);
    updates.automatic = append(gtk_check_menu_item_new_with_label("Automatic Update Checks"));
    bool enabled = !g_key_file_get_boolean(updates.prefs, "updates", "disabled", NULL);
    gtk_check_menu_item_set_active(GTK_CHECK_MENU_ITEM(updates.automatic), enabled);
    g_signal_connect(updates.automatic, "toggled", G_CALLBACK(toggle_updates), NULL);
    schedule_updates(NULL);
}

static void stop_updates(void) {
    if (updates.timer) g_source_remove(updates.timer);
    if (updates.notice) g_source_remove(updates.notice);
    if (updates.process) g_subprocess_force_exit(updates.process);
    if (updates.dialog) gtk_widget_destroy(updates.dialog);
    g_clear_object(&updates.process);
    g_clear_pointer(&updates.prefs, g_key_file_unref);
    g_free(updates.file);
    g_free(updates.result);
}
#endif
