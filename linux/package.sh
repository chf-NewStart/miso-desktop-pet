#!/bin/sh
# Source-only by default. Optionally pass a directory of built Linux binaries.
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
stage=$(mktemp -d build/package-XXXXXX)
trap 'rm -rf "$stage"' EXIT
dest="$stage/Miso"
mkdir -p "$dest/linux" "$dest/maker"
# Explicit list so personal PNGs, test fixtures and diagnostics cannot get in.
cp miso.png bear.png bed.png work.png wheel.png pet.h wheel.h companions.h install.sh run.sh "$dest/"
cp linux/Makefile linux/miso.c linux/screenshots.h linux/updates.h linux/updates.py "$dest/linux/"
cp maker/index.html maker/style.css maker/maker.js maker/character.js maker/sample.js "$dest/maker/"
cp linux/README.txt "$dest/README.txt"
if [ "$#" -gt 0 ]; then
    mkdir "$dest/bin"
    for name in miso-aarch64 miso-x86_64; do
        cp "$1/$name" "$dest/bin/"
        chmod 755 "$dest/bin/$name"
    done
fi
if [ -n "${2:-}" ]; then
    mkdir "$dest/pets"
    for who in Ittisak Sardaar; do
        for style in Cute Real; do
            cp "$2/$who ($style).png" "$dest/pets/"
        done
    done
    chmod 644 "$dest/pets/"*.png
fi
(cd "$stage" && zip -X -q -r Miso-Linux.zip Miso)
mv "$stage/Miso-Linux.zip" build/Miso-Linux.zip
printf 'Linux archive ready in %s/build/Miso-Linux.zip\n' "$PWD"
