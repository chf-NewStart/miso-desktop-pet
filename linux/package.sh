#!/bin/sh
# Source-only by default. Optionally pass a directory of built Linux binaries.
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
stage=$(mktemp -d build/package-XXXXXX)
trap 'rm -rf "$stage"' EXIT
dest="$stage/Miso"
. ./linux/stage.sh
sheets=${2:-}
if [ -z "$sheets" ] && [ -d pets ]; then sheets=pets; fi
stage_miso "$dest" "$sheets"
cp pet.h wheel.h companions.h gesture.h fast.h install.sh run.sh "$dest/"
cp linux/Makefile linux/miso.c linux/screenshots.h linux/updates.h linux/LGPL-2.1.txt "$dest/linux/"
if [ "$#" -gt 0 ]; then
    mkdir "$dest/bin"
    for name in miso-aarch64 miso-x86_64; do
        cp "$1/$name" "$dest/bin/"
        chmod 755 "$dest/bin/$name"
    done
fi
(cd "$stage" && zip -X -q -r Miso-Linux.zip Miso)
mv "$stage/Miso-Linux.zip" build/Miso-Linux.zip
printf 'Linux archive ready in %s/build/Miso-Linux.zip\n' "$PWD"
