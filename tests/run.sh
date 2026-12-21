#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
cc -std=c99 -Wall -Wextra -Werror -pedantic tests/motion.c -lm -o build/motion-tests
build/motion-tests
cc -std=c99 -Wall -Wextra -Werror -pedantic tests/fast.c -lm -o build/fast-tests
build/fast-tests
if [ "$(uname)" = Darwin ]; then
    xcrun clang -fobjc-arc -Wall -Wextra -Werror -framework AppKit -framework ImageIO \
        -framework UniformTypeIdentifiers -framework Vision -framework WebKit -framework IOKit -framework QuartzCore tests/mac.m -o build/mac-tests
    build/mac-tests
fi
