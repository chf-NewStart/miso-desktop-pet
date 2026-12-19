CC ?= cc
CFLAGS ?= -O2
GTK := gtk+-3.0

../build/miso: miso.c screenshots.h updates.h ../pet.h ../wheel.h ../companions.h ../gesture.h
	@pkg-config --atleast-version=3.22 $(GTK) || { echo "Install GTK 3.22+ development files and pkg-config."; exit 1; }
	@mkdir -p ../build
	$(CC) -std=c99 -Wall $(CPPFLAGS) $(CFLAGS) $$(pkg-config --cflags $(GTK)) \
		miso.c -o $@ $(LDFLAGS) $$(pkg-config --libs $(GTK)) -lm

.PHONY: run
run: ../build/miso
	../build/miso
