Miso for Linux

If an earlier copy is running, right-click its pet and choose Quit Miso.
Extract the whole ZIP to a fresh, writable folder. Open a terminal in the
extracted Miso folder and run

    sh run.sh

Use an X11 session with a compositor. Wayland is unsupported. The launcher
checks for missing packages, shows the proposed install command and asks
before making changes. Run it as your regular user.

If upgrading, copy your own cartoon PNGs from the previous pets/ folder
into the new pets/ folder. Keep the two new Ittisak and Sardaar files
so the desk and break animations stay up to date.

Move pointer → chase → catch → rest → nap
Right-click  → controls → switch pets, change size or quit
Quick click  → give a pat → repeat for more hearts
Drag         → move a pet, desk or bed
Hold 0.4 s   → action wheel → release → click a wedge

                  Work
     Size or Break      Sleep
              Pets  ×   Shots
               Quit   More

Hold the left button over a pet, desk or bed. Everyone holds still
while you choose. Pets opens the companion list, Shots shows recent
screenshots and More opens all controls. To close the wheel, press Esc,
click the ×, click outside or right-click. Quit exits Miso. Releasing
the hold by itself never selects a wedge.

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

The PNG holds only the drawn poses. To add a pack manually, put its pets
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
turn off Automatic Update Checks. Copies older than 1.2 need a manual
update once. Get the latest ZIP at

    https://github.com/chf-NewStart/miso-desktop-pet/releases/latest/download/Miso-Linux.zip

Requirements and setup

The bundled x86_64 and aarch64 binaries need GTK 3.22+ and glibc 2.35+.
Python 3 handles update checks. Keep the extracted files together. The
installer supports apt-get, dnf, pacman and zypper. It offers a local
build when the executable is missing or incompatible.

    sh install.sh --check    Check only, without changing anything
    sh install.sh            Set up Miso without launching
    sh run.sh --build        Compile from source and run
