#!/bin/sh
set -eu
cd "$(dirname "$0")"

if [ "$(uname -s)" != Linux ]; then
    echo "This launcher is for Linux. On macOS open Miso.app." >&2
    exit 1
fi
if [ "${XDG_SESSION_TYPE:-}" = wayland ] || [ -z "${DISPLAY:-}" ]; then
    echo "Miso needs a graphical X11 session with a compositor. Wayland is not supported." >&2
    exit 1
fi

binary="./bin/miso-$(uname -m)"
if [ "${1:-}" != --build ] && [ -f "$binary" ]; then
    # Some archive extractors drop the executable bit.
    if [ ! -x "$binary" ]; then chmod u+x "$binary"; fi
    if command -v ldd >/dev/null && LC_ALL=C ldd "$binary" 2>&1 | grep -q 'not found'; then
        echo "Missing runtime libraries. Trying a local build instead." >&2
    else
        exec "$binary"
    fi
fi

if ! command -v make >/dev/null || ! command -v cc >/dev/null ||
   ! command -v pkg-config >/dev/null || ! pkg-config --atleast-version=3.22 gtk+-3.0; then
    echo "Building Miso requires a C compiler, make, pkg-config and GTK 3.22+ headers." >&2
    echo "On Debian or Ubuntu, install build-essential pkg-config libgtk-3-dev." >&2
    exit 1
fi
make -s -C linux
exec ./build/miso
