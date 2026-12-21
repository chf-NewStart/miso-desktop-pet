Miso for Linux

If an earlier copy is running, right-click its pet and choose Quit Miso.

Debian or Ubuntu with an Xorg desktop

    Intel or AMD 64-bit  → Miso-Linux-amd64.deb
    ARM 64-bit           → Miso-Linux-arm64.deb
    Open in Software     → Install → Applications → Miso

Your package manager installs GTK 3 and other system dependencies.
An internet connection may be needed to download missing packages.
Use your normal software manager to remove or upgrade Miso. Imported
cartoons stay in ~/.local/share/miso/pets/ under your own account.

Other distributions and the portable ZIP

Extract the whole ZIP to a fresh, writable folder. Open a terminal in the
extracted Miso folder and run

    sh run.sh

Use an X11 session with a compositor. Wayland is unsupported. The launcher
checks for missing packages, shows the proposed install command and asks
before making changes. Run it as your regular user.

If upgrading the ZIP, copy your own cartoon PNGs from the previous pets/ folder
into the new pets/ folder. Keep the five bundled characters fresh by using the new sheets.

Move pointer → chase → catch → rest → nap
Right-click  → controls → switch pets, change size or quit
Quick click  → give a pat → repeat for more hearts
Drag         → move a pet, desk or bed
Hold 0.4 s   → action wheel → release → click a wedge

                   Work
     Size or Break      Sleep
              Pets   ×   Shots
              Quit      More
                   Race

Hold the left button over a pet, desk or bed. Everyone holds still
while you choose. Pets opens the companion list, Shots shows recent
screenshots and More opens all controls. Choose Race or press R while
the wheel is open to play Beat Sprint in your browser. You can also
choose Race (Beat Sprint) from the right-click menu.

To close the wheel, press Esc, click the ×, click outside or right-click.
Quit exits Miso. Releasing the hold by itself never selects a wedge.

Quick pats make pets greet you, look up at work or cuddle their pillow.
Start dragging before the wheel opens. Free pets resume chasing when
you move away. A desk or bed stays where you drop it until you switch modes.

Choosing pets

Wheel → Pets → Main Pet → choose a character
             → check names to add or remove companions
             → All Pets or Just One Pet

You can also right-click a pet and choose a character name. Making an
active companion the main pet keeps both characters and their current
activities. Choosing a new character replaces the main one.

The main pet stays checked in Pets, also available under Companions in
the controls. Add up to five companions. All Pets appears when everyone
fits. Just One Pet leaves only the main pet.

Choose any of seven characters, up to six on screen together. With
Fast Mode enabled, wiggle the pointer back and forth in three strokes,
at least 55 pixels each in 0.45 seconds. Pause briefly or move away
and allow two seconds between calls.

    Near a character → bounce
    Ittisak → skate       Sardaar → turn into a Persian cat and leap
    Nasser → accelerate   Husam → swim   Houfu → box and dash

Nasser stays awake. Miso and Maple keep their usual chase.

Free pets chase your moving pointer at different speeds. Aim at one to
hold the group still for a click. When the pointer stops,
they catch up, rest in place and eventually nap. Move the pointer again
to wake them and resume the chase.

Size, Stay Along Bottom Edge and Ignore Pet Clicks apply to the whole
group. Pause Chasing is available when everyone is free.

Work and Sleep

Work and Sleep apply only to the pet you click. Each pet gets its
own desk or bed at the bottom of the screen. Hold on a desk and choose
Stop work to let that pet resume chasing. Others keep working. Choose
Wake up for a sleeping pet, or switch directly between modes. Work and
Sleep end a group pause. Tray controls and reopening Miso target the
main pet.

For a shared break, select Ittisak (Cute) and Sardaar (Real).
Try any of these options.

    Rest side by side for 5 seconds ─┐
    Work at desks for 10 seconds ───┼→ snack or shoulder rub → return
    Choose Break on either wheel ───┘

Break replaces Size on the wheel while available. The scenes alternate
and last four seconds. Each pet keeps its own spot and work setting.
Moving the pointer interrupts an automatic rest break. Choosing Sleep
keeps that pet out of shared breaks until you wake it.

Ignore Pet Clicks lets all clicks pass through. Use the tray to restore
clicks, or run sh run.sh in another terminal in the same D-Bus session.

Make a cartoon

1. Choose Make a Cartoon… to open the local editor in your browser.
2. Pick up to six JPG or PNG photos of the same person. Select each
   thumbnail and align its face oval. The editor combines color samples
   from the photos for one pet. Edit the face, hair, outfit and accessories,
   preview the animation and export one PNG.
3. Right-click the pet, choose Import Cartoon… and select that PNG.
   Miso switches to your cartoon and saves a copy in pets/ for next time.

The PNG holds only the drawn poses. In the ZIP version, put a new pets
folder next to miso.png and reopen the controls. Character sheets are
5120 pixels wide. Each supported height adds to the previous one.

    1280 px → basic poses and a shared desk
    1536 px → eyes follow the pointer
    1792 px → custom work animation
    2304 px → both break scenes
    2560 px → a greeting at the desk

Choose Pictures… uses a PNG or JPG for one session. Transparent PNGs make
cutouts. JPGs keep their backgrounds. For a walk cycle, select 2–16 frames
together. Face right, align the feet on equal-sized canvases and number
the files in order. The first frame appears at rest.

Recent screenshots

Choose Recent Screenshots… for up to five local screenshots, newest first.
Open a thumbnail or press Esc to dismiss. Miso checks Pictures/Screenshots
and common screenshot names in Pictures, Desktop and Home when the menu
opens. It does not capture your screen or upload photos. Check the pets
folder for personal characters before sharing any folder or ZIP.

Updates

Miso checks GitHub for a newer Linux release daily by default. Choose
View Release to see the download or Later to dismiss the notice. You
decide when to install. Right-click a pet for Check for Updates… or to
turn off Automatic Update Checks. Find installers and the ZIP at

    https://github.com/chf-NewStart/miso-desktop-pet/releases/latest

Requirements and setup

The ZIP binaries need GTK 3.22+ and compatible system libraries.
Miso links dynamically to GTK, GLib, GdkPixbuf, Cairo and glibc. These
libraries and their use are covered by the GNU Lesser General Public
License. See linux/LGPL-2.1.txt in the ZIP or /usr/share/common-licenses/LGPL-2.1
on Debian and Ubuntu. Your distribution maintains each library's copyright
notices and any additional terms in its package documentation.

Python 3 handles update checks. Keep the extracted files together. The
installer supports apt-get, dnf, pacman and zypper. It offers a local
build when the executable is missing or incompatible.

    sh install.sh --check    Check only, without changing anything
    sh install.sh            Set up Miso without launching
    sh run.sh --build        Compile from source and run
