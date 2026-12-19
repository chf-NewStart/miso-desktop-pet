#!/bin/sh
# Keep setup and launch on the same dependency check. Only the distribution
# package manager runs with elevated privileges, never Miso or its build.
set -eu
cd "$(dirname "$0")"
check=false
build=false
launch=false
for flag do
    case "$flag" in
        --check) check=true ;;
        --build) build=true ;;
        --launch) launch=true ;;
        *) echo 'Usage: sh install.sh [--check] [--build]' >&2; exit 2 ;;
    esac
done

fail() { printf '%s\n' "$*" >&2; exit 1; }
have() { command -v "$1" >/dev/null 2>&1; }

[ "$(uname -s)" = Linux ] || fail "This installer is for Linux. On macOS open Miso.app."
if "$launch" && ! "$check"; then
    if [ "${XDG_SESSION_TYPE:-}" = wayland ] || [ -z "${DISPLAY:-}" ]; then
        fail "Miso needs a graphical X11 session with a compositor. Wayland is not supported."
    fi
fi

binary="./bin/miso-$(uname -m)"
# A missing GTK runtime is distinct from an incompatible binary. Never try
# to upgrade the system C library to make a bundled executable run.
inspect_binary() {
    libraries=$(LC_ALL=C ldd "$binary" 2>&1) || return 1
    case "$libraries" in
        *GLIBC_*'not found'*|*'not a dynamic executable'*) return 1 ;;
        *'=> not found'*) runtime_missing=true ;;
        *libgtk-3.so.0*) runtime_missing=false ;;
        *) return 1 ;;
    esac
}
if ! "$build"; then
    if [ ! -f "$binary" ] || ! have ldd || ! inspect_binary; then
        build=true
    fi
fi

manager=manual
for candidate in apt-get dnf pacman zypper; do
    if have "$candidate"; then manager=$candidate; break; fi
done

# All package names come from this fixed list. The runtime GTK package
# pulls in GDK, GdkPixbuf, GLib and Cairo as dependencies.
gtk=gtk3
headers=gtk3-devel
pkgconfig=pkgconf-pkg-config
compiler=gcc
python=python3
case "$manager" in
    apt-get)
        gtk=libgtk-3-0
        if ! "$build" && "$runtime_missing" &&
           LC_ALL=C apt-cache show libgtk-3-0t64 2>/dev/null | grep -q '^Package: libgtk-3-0t64$'; then
            gtk=libgtk-3-0t64
        fi
        compiler="gcc libc6-dev"
        headers=libgtk-3-dev
        pkgconfig=pkg-config ;;
    pacman) headers=gtk3; pkgconfig=pkgconf; python=python ;;
    zypper) gtk=libgtk-3-0; pkgconfig=pkg-config ;;
    manual) pkgconfig=pkg-config ;;
esac

find_missing() {
    missing=
    if "$build"; then
        if ! have cc; then missing="$compiler"; fi
        if ! have make; then missing="$missing make"; fi
        if ! have pkg-config; then
            missing="$missing $pkgconfig"
            # pkg-config can itself be the only missing part.
            if ! [ -f /usr/include/gtk-3.0/gtk/gtk.h ]; then missing="$missing $headers"; fi
        elif ! pkg-config --atleast-version=3.22 gtk+-3.0; then
            missing="$missing $headers"
        fi
    elif "$runtime_missing"; then
        missing="$gtk"
    fi
    if ! have python3; then missing="$missing $python"; fi
    # Minimal Debian installations can lack the SVG loader for GTK
    # checkmarks and the trust store needed for HTTPS release checks.
    if [ "$manager" = apt-get ] && have dpkg-query; then
        for package in librsvg2-common ca-certificates; do
            # Multiarch systems can have a separate SVG loader for each CPU.
            # Ask for the native library only. Certificates are shared.
            query=$package
            if [ "$package" = librsvg2-common ] && have dpkg; then
                query="$package:$(dpkg --print-architecture)"
            fi
            if ! dpkg-query -W -f='${db:Status-Status}\n' "$query" 2>/dev/null | grep -qx installed; then
                missing="$missing $package"
            fi
        done
    fi
}
find_missing
if [ -n "$missing" ]; then
    if "$build"; then
        echo "Miso needs a local build using GTK 3.22 or newer."
    elif "$runtime_missing"; then
        printf '%s\n' "$libraries" | grep '=> not found' >&2
    fi
    # Split only our fixed package names, never ldd output or user input.
    # shellcheck disable=SC2086
    set -- $missing
    echo "Missing packages: $*"
    case "$manager" in
        apt-get) set -- apt-get install --no-install-recommends "$@" ;;
        dnf) set -- dnf install "$@" ;;
        pacman) set -- pacman -S --needed "$@" ;;
        zypper) set -- zypper install "$@" ;;
        *) fail "Install the equivalents with your distribution's package manager, then rerun sh install.sh." ;;
    esac
    echo "Proposed command: $*"
    if "$check" || { "$launch" && ! [ -t 0 ]; }; then
        fail "Run sh install.sh in a terminal to install missing packages."
    fi
    printf 'Install these packages and their dependencies? [y/N] '
    IFS= read -r reply || reply=
    case "$reply" in
        y|Y|[Yy][Ee][Ss]) ;;
        *) fail "No packages were installed." ;;
    esac
    if [ "$(id -u)" != 0 ]; then
        have sudo || fail "Ask an administrator to run $* and then retry sh install.sh."
        set -- sudo "$@"
    fi
    "$@" || fail "Package installation failed. Check the package manager output and retry sh install.sh."
    if ! "$build"; then
        inspect_binary || fail "This binary is incompatible. Run sh install.sh --build."
    fi
    find_missing
    [ -z "$missing" ] || fail "Still missing after installation: $missing. Check your distribution's packages."
fi

if "$check"; then
    if "$build"; then echo "Local build dependencies are ready."
    else echo "Bundled Miso dependencies are ready."; fi
    exit 0
fi
if "$build"; then
    make -s -C linux || fail "Local build failed. Check the compiler output above."
    binary=./build/miso
fi
# Some ZIP extractors drop the executable bit.
if [ ! -x "$binary" ]; then chmod u+x "$binary"; fi
if "$launch"; then exec "$binary"; fi
echo "Miso is ready. Run sh run.sh in this folder in an X11 desktop session."
