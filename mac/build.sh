#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

# Sign before adding the .app suffix. Synced Desktop folders can immediately
# attach Finder metadata to .app directories, which prevents signing in place.
mkdir -p build
stage=$(mktemp -d build/Miso-XXXXXX)
trap 'rm -rf "$stage"' EXIT
chmod 755 "$stage"
contents="$stage/Contents"
mkdir -p "$contents/MacOS" "$contents/Resources/maker"
xcrun clang -fobjc-arc -O2 -Wall -Wextra -mmacosx-version-min=11.0 \
    -arch arm64 -arch x86_64 -framework AppKit -framework ImageIO \
    -framework UniformTypeIdentifiers -framework Vision -framework WebKit -framework IOKit -framework QuartzCore \
    mac/Miso.m -o "$contents/MacOS/Miso"
cp -X mac/Info.plist "$contents/"
cp -X miso.png bear.png peek.png bed.png work.png affection.png "$contents/Resources/"
cp -X maker/index.html maker/style.css maker/maker.js maker/character.js maker/sample.js bed.png "$contents/Resources/maker/"
if [ -f mac/Miso.icns ]; then
    cp -X mac/Miso.icns "$contents/Resources/"
fi
if [ -n "${1:-}" ]; then
    mkdir "$contents/Resources/pets"
    cp -X "$1/Ittisak (Cute).png" "$1/Sardaar (Real).png" "$contents/Resources/pets/"
    for sheet in 'Nasser (Rider).png' 'Husam (Swimmer).png' 'Houfu (Fighter).png'; do
        if [ -f "$1/$sheet" ]; then
            cp -X "$1/$sheet" "$contents/Resources/pets/"
        fi
    done
    chmod 644 "$contents/Resources/pets/"*.png
    for strip in ittisak-skating.png sardaar-persian.png sardaar-chibi.png; do
        if [ -f "$strip" ]; then cp -X "$strip" "$contents/Resources/"; fi
    done
    if [ -f "$1/Nasser (Rider).png" ] && [ -f nasser-start.png ]; then
        cp -X nasser-start.png "$contents/Resources/"
    fi
    if [ -f "$1/Houfu (Fighter).png" ] && [ -f houfu-roll.png ]; then
        cp -X houfu-roll.png "$contents/Resources/"
    fi
fi
if [ -n "${MISO_SIGN_IDENTITY:-}" ]; then
    codesign --force --options runtime --timestamp --sign "$MISO_SIGN_IDENTITY" "$stage"
else
    codesign --force --sign - "$stage"
fi
codesign --verify --strict "$stage"
# Keep the old bundle out of the copy so optional portraits and stale
# signature resources cannot carry over between release and local builds.
if [ -d build/Miso.app ]; then
    mv build/Miso.app "$stage.old"
fi
if ! mv "$stage" build/Miso.app; then
    if [ -d "$stage.old" ]; then mv "$stage.old" build/Miso.app; fi
    exit 1
fi
if [ -d "$stage.old" ]; then rm -rf "$stage.old"; fi
codesign --verify build/Miso.app
printf 'Built %s/build/Miso.app\n' "$PWD"
