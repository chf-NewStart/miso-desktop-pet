// Portable Win32 desktop pet. All images are embedded in the executable.
#define UNICODE
#define _UNICODE
#define COBJMACROS
#define WIN32_LEAN_AND_MEAN
#define _WIN32_WINNT 0x0601
#include <windows.h>
#include <shellapi.h>
#include <objbase.h>
#include <string.h>
#include <stdlib.h>
#include "artwork.h"
#include "movement.h"

enum { TRAY_MESSAGE = WM_APP+1, TIMER = 1, MODE_FAST = 200, PAUSE, EDGE,
       SLEEP_MODE, WORK_MODE, THROUGH, HELP_PET, QUIT_PET, SMALL, MEDIUM, LARGE, RACE };
static const wchar_t *const names[] = {
    L"Miso the Cat", L"Maple the Bear", L"Ittisak (Cute)", L"Sardaar (Real)",
    L"Nasser (Rider)", L"Husam (Swimmer)", L"Houfu (Fighter)"
};
static const double scales[] = {1.0, 1.5, 2.0};
static int character = CAT, size_choice = SMALL;
static double scale = 1, last_tick;
static bool fast = true, paused, edge, through, in_menu, tray_added;
static NOTIFYICONDATAW tray;
static UINT taskbar_created;
static Pet pet;
static Movement moves;
static PetFrame shown;
static int shown_sheet, shown_effect;

static double seconds(void) {
    LARGE_INTEGER counter, frequency;
    QueryPerformanceCounter(&counter);
    QueryPerformanceFrequency(&frequency);
    return (double)counter.QuadPart / frequency.QuadPart;
}

static RECT work_area(POINT cursor) {
    MONITORINFO monitor = {0};
    monitor.cbSize = sizeof(monitor);
    if (!GetMonitorInfoW(MonitorFromPoint(cursor, MONITOR_DEFAULTTONEAREST), &monitor))
        SystemParametersInfoW(SPI_GETWORKAREA, 0, &monitor.rcWork, 0);
    return monitor.rcWork;
}

static void anchor_visible(void) {
    // Start a drag, size change or mode change at the displayed position,
    // even when the hidden physics is ahead of a jump or punch.
    if (shown_sheet) {
        pet.x = shown.x + size.cx / 2;
        pet.y = shown.y + size.cy / 2;
    }
    pet.speed = pet.travel = 0;
    pet.moving = pet.swat = false;
    moves = (Movement){0};
}

static void select_pet(int id) {
    anchor_visible();
    free_sheets();
    shown_sheet = 0;
    character = id;
    pet.touch = (PetTouch){0};
    if (id == NASSER && pet_asleep(&pet)) pet_sleep(&pet, false);
    pet.stays_awake = id == NASSER;
}

static bool tick(HWND window, double dt, POINT cursor) {
    RECT work = work_area(cursor);
    bool hovering = !through && WindowFromPoint(cursor) == window;
    bool button = (GetAsyncKeyState(VK_LBUTTON) & 0x8000) != 0;
    if (pet.touch.state == PET_DRAG)
        pet_drag_to(&pet, cursor.x, cursor.y, work.left, work.top,
                    work.right-work.left, work.bottom-work.top, scale);
    pet.touch.remaining = fmax(0, pet.touch.remaining - pet_clamp(dt, 0, .08));
    int sheet;
    PetFrame f = movement_tick(&moves, &pet, character, sheet_rows(character), &sheet,
        dt, cursor.x, cursor.y, work.left, work.top, work.right-work.left, work.bottom-work.top,
        scale, fast, edge, paused, hovering, button);
    int effect = pet_effect(&pet);
    if (shown_sheet == sheet && shown_effect == effect && shown.row == f.row && shown.col == f.col &&
        shown.left == f.left && shown.bed == f.bed && shown.desk == f.desk) {
        if (shown.x != f.x || shown.y != f.y)
            SetWindowPos(window, NULL, (int)f.x, (int)f.y, 0, 0, SWP_NOSIZE|SWP_NOZORDER|SWP_NOACTIVATE);
    } else if (!present(window, sheet, f, effect)) return false;
    shown = f;
    shown_sheet = sheet;
    shown_effect = effect;
    return true;
}

static void click_through(HWND window, bool enable) {
    LONG_PTR style = GetWindowLongPtrW(window, GWL_EXSTYLE);
    through = enable;
    SetWindowLongPtrW(window, GWL_EXSTYLE, enable ? style | WS_EX_TRANSPARENT : style & ~WS_EX_TRANSPARENT);
}

// Keep the compiler runtime's notices available inside the portable EXE.
static INT_PTR CALLBACK notice_dialog(HWND dialog, UINT message, WPARAM wp, LPARAM lp) {
    (void)lp;
    if (message == WM_INITDIALOG) {
        HRSRC res = FindResourceW(NULL, MAKEINTRESOURCEW(NOTICE_TEXT), RT_RCDATA);
        HGLOBAL data = res ? LoadResource(NULL, res) : NULL;
        const char *bytes = data ? LockResource(data) : NULL;
        int count = bytes ? (int)SizeofResource(NULL, res) : 0;
        // The standard multiline edit control expects Windows line endings.
        char *lines = malloc(2*count + 1);
        wchar_t *text = calloc(2*count + 1, sizeof(wchar_t));
        if (count && lines && text) {
            int n = 0;
            for (int i = 0; i < count; ++i) {
                if (bytes[i] == '\r') continue;
                if (bytes[i] == '\n') lines[n++] = '\r';
                lines[n++] = bytes[i];
            }
            if (MultiByteToWideChar(CP_UTF8, 0, lines, n, text, n))
                SetDlgItemTextW(dialog, NOTICE_EDIT, text);
        }
        free(text);
        free(lines);
        return TRUE;
    }
    if (message == WM_CLOSE || (message == WM_COMMAND && (LOWORD(wp) == IDOK || LOWORD(wp) == IDCANCEL))) {
        EndDialog(dialog, IDOK);
        return TRUE;
    }
    return FALSE;
}

static void command(HWND window, UINT action) {
    if (action >= CAT && action <= HOUFU) select_pet((int)action);
    else if (action >= SMALL && action <= LARGE) {
        anchor_visible();
        size_choice = (int)action;
        scale = scales[size_choice - SMALL];
        shown_sheet = 0;
        if (!make_canvas(scale)) DestroyWindow(window);
    } else switch (action) {
        case MODE_FAST: anchor_visible(); fast = !fast; break;
        case PAUSE: paused = !paused; break;
        case EDGE: anchor_visible(); edge = !edge; break;
        case SLEEP_MODE: anchor_visible(); paused = false; pet_sleep(&pet, !pet.sleeping); break;
        case WORK_MODE: anchor_visible(); paused = false; pet_work(&pet, !pet.working); break;
        case THROUGH: click_through(window, !through); break;
        case RACE:
            if ((INT_PTR)ShellExecuteW(window, L"open", L"https://houfu72.com/miso-desktop-pet/Pocket/",
                                       NULL, NULL, SW_SHOWNORMAL) <= 32)
                MessageBoxW(window, L"Could not open Beat Sprint. Check your default browser.",
                            L"Miso", MB_OK | MB_ICONERROR);
            break;
        case NOTICE_DIALOG:
            DialogBoxW(GetModuleHandleW(NULL), MAKEINTRESOURCEW(NOTICE_DIALOG), window, notice_dialog);
            break;
        case HELP_PET:
            MessageBoxW(window, L"Click to pat. Drag to move. Right-click or hold to open this menu.\n\n"
                L"Choose Ittisak, Sardaar, Nasser, Husam or Houfu for Fast mode. Wiggle the pointer "
                L"back and forth in three quick strokes where you want your pet to go. "
                L"A nearby pet bounces. Wait two seconds before calling again.\n\n"
                L"Click the Miso icon in the notification area to change pets, restore clicks or quit.",
                L"Playing with Miso", MB_OK | MB_ICONINFORMATION);
            break;
        case QUIT_PET: DestroyWindow(window); break;
    }
}

static void menu(HWND window, POINT pos) {
    if (in_menu) return;
    in_menu = true;
    HMENU root = CreatePopupMenu(), sizes = CreatePopupMenu();
    for (int id = CAT; id <= HOUFU; ++id)
        AppendMenuW(root, MF_STRING, id, names[id-CAT]);
    CheckMenuRadioItem(root, CAT, HOUFU, character, MF_BYCOMMAND);
    AppendMenuW(root, MF_SEPARATOR, 0, NULL);
    AppendMenuW(root, MF_STRING, RACE, L"&Race (Beat Sprint)");
    if (trick_kind(character) != FAST_NONE)
        AppendMenuW(root, fast ? MF_CHECKED : 0, MODE_FAST, L"Fast mode");
    AppendMenuW(root, paused ? MF_CHECKED : 0, PAUSE, L"Pause chasing");
    AppendMenuW(root, edge ? MF_CHECKED : 0, EDGE, L"Stay on bottom edge");
    if (character != NASSER)
        AppendMenuW(root, pet.sleeping ? MF_CHECKED : 0, SLEEP_MODE, pet.sleeping ? L"Wake up" : L"Sleep mode");
    AppendMenuW(root, pet.working ? MF_CHECKED : 0, WORK_MODE, pet.working ? L"Stop working" : L"Work mode");
    AppendMenuW(sizes, MF_STRING, SMALL, L"100%");
    AppendMenuW(sizes, MF_STRING, MEDIUM, L"150%");
    AppendMenuW(sizes, MF_STRING, LARGE, L"200%");
    CheckMenuRadioItem(sizes, SMALL, LARGE, size_choice, MF_BYCOMMAND);
    AppendMenuW(root, MF_POPUP, (UINT_PTR)sizes, L"Size");
    if (tray_added) AppendMenuW(root, through ? MF_CHECKED : 0, THROUGH, L"Click through");
    AppendMenuW(root, MF_SEPARATOR, 0, NULL);
    AppendMenuW(root, MF_STRING, HELP_PET, L"How to play");
    AppendMenuW(root, MF_STRING, NOTICE_DIALOG, L"Third-party notices");
    AppendMenuW(root, MF_STRING, QUIT_PET, L"Quit Miso");
    SetForegroundWindow(window);
    UINT action = TrackPopupMenuEx(root, TPM_RIGHTBUTTON | TPM_RETURNCMD | TPM_NONOTIFY,
                                   pos.x, pos.y, window, NULL);
    DestroyMenu(root);
    PostMessageW(window, WM_NULL, 0, 0);
    command(window, action);
    last_tick = seconds();
    moves.wiggle = (Wiggle){0};
    in_menu = false;
}

static void press(HWND window, POINT cursor, bool released) {
    int action = pet_press_update(&pet, seconds(), cursor.x, cursor.y, released);
    if (action == PET_DROP || action == PET_DRAG) {
        RECT r = work_area(cursor);
        pet_drag_to(&pet, cursor.x, cursor.y, r.left, r.top, r.right-r.left, r.bottom-r.top, scale);
    }
    if (action == PET_HOLD || released) ReleaseCapture();
    if (action == PET_HOLD) menu(window, cursor);
}

static LRESULT CALLBACK handle(HWND window, UINT msg, WPARAM wp, LPARAM lp) {
    POINT cursor = {0};
    if (taskbar_created && msg == taskbar_created) {
        tray_added = Shell_NotifyIconW(NIM_ADD, &tray) != 0;
        if (!tray_added) click_through(window, false);
        return 0;
    }
    switch (msg) {
        case WM_TIMER: {
            if (in_menu || !GetCursorPos(&cursor)) return 0;
            double now = seconds(), dt = now - last_tick;
            last_tick = now;
            if (pet.touch.state != PET_NONE) press(window, cursor, false);
            if (IsWindow(window) && !tick(window, dt, cursor)) {
                KillTimer(window, TIMER);
                MessageBoxW(window, L"Miso could not draw the selected pet.", L"Miso", MB_ICONERROR);
                DestroyWindow(window);
            }
            return 0;
        }
        case WM_LBUTTONDOWN:
            if (GetCursorPos(&cursor)) {
                anchor_visible();
                SetCapture(window);
                pet_press_begin(&pet, seconds(), cursor.x, cursor.y);
            }
            return 0;
        case WM_LBUTTONUP:
            if (pet.touch.state != PET_NONE && GetCursorPos(&cursor)) press(window, cursor, true);
            return 0;
        case WM_CAPTURECHANGED:
            if (pet.touch.state != PET_NONE) pet_press_cancel(&pet);
            return 0;
        case TRAY_MESSAGE:
            if (lp != WM_LBUTTONUP && lp != WM_RBUTTONUP) return 0;
            // Fall through to the same menu as a right-click on the pet.
            /* fall through */
        case WM_RBUTTONUP:
            if (GetCursorPos(&cursor)) menu(window, cursor);
            return 0;
        case WM_DISPLAYCHANGE:
            pet.started = false;
            moves = (Movement){0};
            return 0;
        case WM_DESTROY:
            KillTimer(window, TIMER);
            if (tray_added) Shell_NotifyIconW(NIM_DELETE, &tray);
            PostQuitMessage(0);
            return 0;
    }
    return DefWindowProcW(window, msg, wp, lp);
}

// Run against the actual embedded images and a real, hidden layered window.
// No input simulation, tray icon or visible overlay is needed in CI.
static int smoke(HWND window) {
    if (!wiggle_test()) return 10;
    HWND notice = CreateDialogW(GetModuleHandleW(NULL), MAKEINTRESOURCEW(NOTICE_DIALOG), window, notice_dialog);
    if (!notice || !GetWindowTextLengthW(GetDlgItem(notice, NOTICE_EDIT))) return 11;
    DestroyWindow(notice);
    for (int id = CAT; id <= EFFECTS; ++id) {
        if (!load_sheet(id)) return id;
        PetFrame pose = {.x=40, .y=40};
        if (!present(window, id, pose, -1)) return 20;
        if (id <= HOUFU) {
            bool visible = false;
            for (int n = 0; n < size.cx*size.cy; ++n)
                if (screen_pixels[4*n+3] > 128) visible = true;
            if (!visible) return 21;
        }
        free_sheets();
    }
    for (int id = CAT; id <= HOUFU; ++id) {
        select_pet(id);
        pet.started = false;
        if (!tick(window, .016, (POINT){400, 240})) return 22;
        if (pet.stays_awake != (id == NASSER)) return 23;
    }
    return 0;
}

int WINAPI WinMain(HINSTANCE instance, HINSTANCE previous, LPSTR arguments, int show) {
    (void)previous; (void)show;
    bool testing = strcmp(arguments, "--smoke-test") == 0;
    int status = 1;
    HWND window = NULL;
    SetProcessDPIAware();
    srand((unsigned)GetTickCount() ^ GetCurrentProcessId());
    if (FAILED(CoInitializeEx(NULL, COINIT_APARTMENTTHREADED))) return 2;
    if (FAILED(CoCreateInstance(&CLSID_WICImagingFactory, NULL, CLSCTX_INPROC_SERVER,
                                &IID_IWICImagingFactory, (void **)&wic))) goto cleanup;
    WNDCLASSW cls = {0};
    cls.lpfnWndProc = handle;
    cls.hInstance = instance;
    cls.hCursor = LoadCursorW(NULL, IDC_HAND);
    cls.hIcon = LoadIconW(instance, MAKEINTRESOURCEW(ICON_APP));
    cls.lpszClassName = L"MisoDesktopPetWindow";
    if (!RegisterClassW(&cls) || !make_canvas(scale)) goto cleanup;
    window = CreateWindowExW(WS_EX_LAYERED | WS_EX_TOOLWINDOW | WS_EX_TOPMOST | WS_EX_NOACTIVATE,
        cls.lpszClassName, L"Miso Desktop Pet", WS_POPUP, 0, 0, size.cx, size.cy,
        NULL, NULL, instance, NULL);
    if (!window) goto cleanup;
    if (testing) {
        status = smoke(window);
        goto cleanup;
    }
    POINT cursor = {0};
    GetCursorPos(&cursor);
    if (!tick(window, .016, cursor)) goto cleanup;
    tray.cbSize = sizeof(tray);
    tray.hWnd = window;
    tray.uID = 1;
    tray.uFlags = NIF_MESSAGE | NIF_ICON | NIF_TIP;
    tray.uCallbackMessage = TRAY_MESSAGE;
    tray.hIcon = cls.hIcon;
    lstrcpynW(tray.szTip, L"Miso Desktop Pet - click for pets and options", ARRAYSIZE(tray.szTip));
    taskbar_created = RegisterWindowMessageW(L"TaskbarCreated");
    tray_added = Shell_NotifyIconW(NIM_ADD, &tray) != 0;
    ShowWindow(window, SW_SHOWNOACTIVATE);
    last_tick = seconds();
    if (!SetTimer(window, TIMER, 16, NULL)) goto cleanup;
    MSG message;
    int result;
    while ((result = GetMessageW(&message, NULL, 0, 0)) > 0) {
        TranslateMessage(&message);
        DispatchMessageW(&message);
    }
    status = result < 0 ? 3 : 0;
cleanup:
    if (window && IsWindow(window)) DestroyWindow(window);
    free_canvas();
    free_sheets();
    if (wic) IWICImagingFactory_Release(wic);
    CoUninitialize();
    if (!testing && status) MessageBoxW(NULL, L"Miso couldn't start.", L"Miso", MB_ICONERROR);
    return status;
}
