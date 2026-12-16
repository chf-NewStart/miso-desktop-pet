# Miso for Linux

[**Download Miso for Linux · Cute and Real (ZIP, 14.2 MB)**](https://github.com/chf-NewStart/miso-desktop-pet/releases/download/v1.1.0/Miso-Linux-Cute-and-Real.zip)

Miso chases your pointer, looks up when you hover, and curls up on a yoga mat when you choose Sleep Mode. The download includes an offline cartoon maker and six choices.

| Character | Available styles |
| --- | --- |
| Miso | Cat |
| Maple | Bear |
| Ittisak | Cute · Real |
| Sardaar | Cute · Real |

**Requires a composited X11 (Xorg) desktop.** Check with `echo "$XDG_SESSION_TYPE"` in a desktop terminal. If it prints `wayland`, choose an Xorg session at sign-in if your system offers one. Wayland is unsupported.

Cute Sardaar adjusts his glasses before he smiles. Real Ittisak looks up from his phone and flashes a peace sign when he catches the pointer. Both Real styles are illustrated.

## Start Miso

1. If an older copy is running, right-click it and choose **Quit Miso**. Otherwise the old copy may reopen its own character menu.
2. [Download the full ZIP](https://github.com/chf-NewStart/miso-desktop-pet/releases/download/v1.1.0/Miso-Linux-Cute-and-Real.zip) and extract the entire archive to a fresh, writable folder.
3. Open the extracted **Miso** folder, the one containing `run.sh`, `bin` and `pets`. Open a terminal there and run

   ```sh
   sh run.sh
   ```

The cat appears first. **Right-click the cat** to choose another character. All six are ready to use.

```text
Move your pointer → chase → catch → rest
Click the pet     → recent screenshots
Right-click       → switch characters, make a cartoon, sleep or quit
Click the bed     → wake up
```

## If the pet doesn't appear

- Launch from a terminal to see any error. Confirm the session is X11 and desktop compositing is on.
- The ZIP includes x86-64 and ARM64 builds for GTK 3.22+ and glibc 2.35+. For a local build on Debian or Ubuntu, install the build dependencies below.
- If you see only the cat and bear, quit any other copy and check that the extracted `pets` folder contains four PNG files. GitHub’s automatic source archives contain just the base app.

## Build from source

The source tree includes the cat, bear, editor and Linux desktop application. To build on Debian or Ubuntu, run these commands from the repository root.

```sh
sudo apt install build-essential pkg-config libgtk-3-dev
sh run.sh --build
```

## Privacy and controls

The screenshot menu shows recent files when you click the pet. Miso does not take screenshots. The cartoon maker samples colors on your device and exports a sheet of drawn poses. The full download includes four animated portraits without their reference photos.

See [the instructions](INSTRUCTIONS.txt) for photo import, sleep, pausing, click-through and tray controls.
