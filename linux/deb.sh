#!/bin/sh
# Native Debian/Ubuntu build. Nothing is installed on the build machine.
set -eu
cd "$(dirname "$0")/.."
umask 022
mkdir -p build
stage=$(mktemp -d build/deb-XXXXXX)
trap 'rm -rf "$stage"' EXIT
root="$stage/package"
dest="$root/opt/miso"
arch=$(dpkg --print-architecture)
docs="$root/usr/share/doc/miso-desktop-pet"
mkdir -p "$root/DEBIAN" "$dest/bin" "$docs" \
    "$root/usr/share/applications" "$root/usr/share/pixmaps"
. ./linux/stage.sh
stage_miso "$dest" "${1:-pets}"
make -C linux OUT="../$dest/bin/miso" MISO_INSTALLED=1
# Render Miso's first frame as the launcher icon, using the same Cairo decoder.
cc linux/icon.c -o "$stage/icon" $(pkg-config --cflags --libs cairo)
"$stage/icon" "$root/usr/share/pixmaps/miso.png"
cp linux/miso.desktop "$root/usr/share/applications/"

# Keep toolkit libraries replaceable and updated by the host package manager.
# Use the newest libc symbol actually required by this executable.
libc=$(objdump -T "$dest/bin/miso" | sed -n 's/.*(GLIBC_\([0-9.]*\)).*/\1/p' | sort -Vu | tail -n 1)
test -n "$libc"
cp "$dest/README.txt" linux/copyright "$docs/"
cat > "$root/DEBIAN/control" <<CONTROL
Package: miso-desktop-pet
Version: 1.4.0
Architecture: $arch
Section: games
Priority: optional
Maintainer: Miso <chf-NewStart@users.noreply.github.com>
Homepage: https://github.com/chf-NewStart/miso-desktop-pet
Installed-Size: $(du -sk "$root" | cut -f1)
Depends: libc6 (>= $libc), libgtk-3-0t64 (>= 3.22) | libgtk-3-0 (>= 3.22),
 libglib2.0-0t64 (>= 2.50) | libglib2.0-0 (>= 2.50),
 libgdk-pixbuf-2.0-0, libcairo2, librsvg2-common, libgtk-3-common,
 adwaita-icon-theme, gsettings-desktop-schemas, shared-mime-info, python3, ca-certificates
Description: Miso desktop pets for composited X11 sessions
 Choose from seven animated characters, invite companions and use the
 action wheel. Requires a composited Xorg session and the system GTK 3 runtime.
CONTROL
dpkg-deb -Zxz -z3 --root-owner-group --build "$root" "build/Miso-Linux-$arch.deb"
