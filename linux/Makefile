CC ?= cc
CFLAGS ?= -O2
GTK := gtk+-3.0

OUT ?= ../build/miso
MISO_INSTALLED ?= 0

$(OUT): miso.c ../fast.h screenshots.h updates.h ../pet.h ../wheel.h ../companions.h ../gesture.h
	@pkg-config --atleast-version=3.22 $(GTK) || { echo "Install GTK 3.22+ development files and pkg-config."; exit 1; }
	@mkdir -p ../build
	$(CC) -std=c99 -Wall -DMISO_INSTALLED=$(MISO_INSTALLED) $(CPPFLAGS) $(CFLAGS) $$(pkg-config --cflags $(GTK)) \
		miso.c -o $@ $(LDFLAGS) $$(pkg-config --libs $(GTK)) -lm

.PHONY: run
run: ../build/miso
	../build/miso
