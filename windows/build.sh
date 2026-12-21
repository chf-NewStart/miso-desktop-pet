#!/usr/bin/env bash
# A single 64-bit GUI executable. Use MSYS2 UCRT64 or cross-build with MinGW-w64.
set -euo pipefail
cd "$(dirname "$0")/.."
pets=${1:-pets}
if command -v x86_64-w64-mingw32-gcc >/dev/null; then prefix=x86_64-w64-mingw32-; else prefix=; fi
cc=${CC:-${prefix}gcc}
windres=${WINDRES:-${prefix}windres}
out=${OUT_DIR:-build}
mkdir -p "$out"
stage=$(mktemp -d "$out/windows-XXXXXXXX")
trap 'rm -r "$stage"' EXIT
cp "$pets"/*.png "$stage/"
cp windows/Miso.ico windows/Miso.rc windows/resources.h windows/COPYING.MinGW-w64-runtime.txt "$stage/"
cp miso.png bear.png bed.png work.png affection.png ittisak-skating.png \
   sardaar-persian.png sardaar-chibi.png nasser-start.png houfu-roll.png "$stage/"
(cd "$stage" && "$windres" -i Miso.rc -o art.o -O coff)
"$cc" -std=c11 -O2 -Wall -Wextra -static -s -mwindows windows/Miso.c "$stage/art.o" \
   -o "$out/Miso-Windows.exe" -lwindowscodecs -lole32 -luuid -lshell32 -lgdi32 -luser32 -lm
printf 'Built %s/Miso-Windows.exe\n' "$out"
