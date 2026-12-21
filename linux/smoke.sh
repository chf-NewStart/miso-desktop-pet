#!/bin/sh
# Exercise the actual .deb with no system install or access to a live desktop.
set -eu
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
dpkg-deb -x "$1" "$tmp"
app="$tmp/opt/miso"
test -s "$tmp/usr/share/pixmaps/miso.png"
grep -q '^Exec=/opt/miso/bin/miso$' "$tmp/usr/share/applications/miso.desktop"
test -s "$tmp/usr/share/doc/miso-desktop-pet/copyright"
dpkg-deb -f "$1" Depends | grep -q 'libgtk-3-0'
test -z "$(find "$tmp" -name '*.so*' -print -quit)"
if readelf -d "$app/bin/miso" | grep -E 'RPATH|RUNPATH'; then exit 1; fi
ldd "$app/bin/miso" > "$tmp/linked"
grep -F "libgtk-3.so.0 => /" "$tmp/linked"
if grep -q "not found" "$tmp/linked"; then cat "$tmp/linked"; exit 1; fi
export HOME="$tmp/home" XDG_CONFIG_HOME="$tmp/config" XDG_DATA_HOME="$tmp/data"
export XDG_SESSION_TYPE=x11 GSETTINGS_BACKEND=memory NO_AT_BRIDGE=1
mkdir -p "$HOME"
timeout 40s xvfb-run -a dbus-run-session -- sh -ec '
    xcompmgr -a &
    compositor=$!
    trap "kill $compositor 2>/dev/null || true" EXIT
    sleep 1
    "$1" --smoke-test
' check "$app/bin/miso"
