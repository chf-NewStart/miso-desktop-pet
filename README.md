# Miso

[**Download for Mac**](https://github.com/chf-NewStart/miso-desktop-pet/releases/latest/download/Miso-Mac.zip)
 · [**Download for Linux**](https://github.com/chf-NewStart/miso-desktop-pet/releases/latest/download/Miso-Linux.zip)
 · [Release notes](https://github.com/chf-NewStart/miso-desktop-pet/releases/latest)

Meet Miso the Cat, Maple the Bear, Ittisak (Cute) and Sardaar (Real).
Add your own cartoons to bring up to six companions onto your desktop.
Move your pointer to lead
the group or aim at a pet to hold it still for a click. Empty space around
the artwork lets clicks through.

```text
Quick click  → give a pat → click again for more hearts
Drag         → move a pet, its desk or its bed
Hold 0.4 s   → wheel → Pets → Main Pet → choose a character
                            → check names to add companions
                     → Work or Sleep → send this pet to a desk or bed
                     → Break → start the next shared scene
                     → Shots → recent screenshots
                     → More → full menu
                     → Quit → exit Miso
Right-click  → full menu → Quit Miso
```

## Start and stop

Quit any previous copy first. Use the download links above for all four
characters. GitHub's automatic source archives include the cat and bear.

- **Mac** — Unzip `Miso-Mac.zip`, move `Miso.app` into Applications and
  open it. Requires macOS 11 or later on Apple silicon or Intel. Version
  1.3.0 is signed with Developer ID and lacks Apple notarization.
  Gatekeeper may block the downloaded app.
- **Linux** — Extract `Miso-Linux.zip` to a fresh writable folder. Open a
  terminal in the extracted `Miso` folder and run `sh run.sh`. Use a
  composited X11 session. Wayland is unsupported. The launcher checks
  dependencies and asks before installing missing packages with apt-get,
  dnf, pacman or zypper. Use `sh install.sh --check` to check only.
  See the [Linux instructions](linux/README.txt) for build options.

**Right-click the pet** to switch characters, change size or choose
**Quit Miso**. The cat icon in the Mac menu bar or Linux tray opens the
same controls. If the icon is hidden, reopen the app. On Linux, run
`sh run.sh` in another terminal in the same D-Bus desktop session.

## The wheel and companions

**Click to give a pat.** Pets greet you with hearts. Ittisak and Sardaar
look up and smile at their desks. Sleeping pets snuggle into their pillows
and stay asleep. Quick repeated clicks add more hearts, up to three.

**Drag to move a pet.** Start moving before the wheel opens. A free pet
resumes chasing when you move the pointer away. A desk or bed stays where
you put it until you switch modes. Bottom-edge mode keeps free pets on
the bottom edge.

**Hold the left button for 0.4 seconds** over a pet, desk or bed. Release
when the wheel appears, then click a wedge. Releasing alone never selects
an action. **Quit** exits Miso and **Close** dismisses the wheel. Press
Escape, click outside or choose **Close** in the middle to cancel. The
wheel stays inside the display even when the pet is in a corner.

Choose **Pets** on the wheel or **Companions** in the full menu. Check a
pet to add it and uncheck it to remove it. **All Pets** brings everyone
out when the available pets fit the six-pet limit. **Just One Pet**
returns to the main character. The selection lasts for this session.

Choose **Pets → Main Pet** to switch the main character. Picking an
active companion swaps their roles and keeps both pets on screen with
their activities intact. Choosing someone new replaces the main pet.

```text
Move the pointer  → free pets chase at slightly different speeds
Stop moving       → they catch up, rest in place and eventually nap
Move again        → they wake up and resume the chase
```

Once the pets catch up, they stay put until you move the pointer again.
An automatic nap ends with pointer movement. If you chose **Sleep** on
the wheel, choose **Wake up** to get that pet moving again.

**Work** and **Sleep** apply to the pet you selected. Hold on
its desk to stop work or its bed to wake it up. Menu bar and tray
controls target the main pet. Size, pause, bottom edge and click-through
settings affect the group.

| Control | Effect |
| --- | --- |
| Pause Chasing | Freeze the group. Available when everyone is free. |
| Stay Along Bottom Edge | Follow the pointer horizontally along the bottom of the display. |
| Sleep Mode | Resume from pause and head to bed. Choose Wake up on the wheel to resume chasing. |
| Working Mode | Head to a desk. Choose Stop work on the wheel to resume chasing. |
| Take a Break Together | Play the next shared scene early. Break replaces Size on the wheel when the selected pet can take a break. |
| Ignore Pet Clicks | Pass all clicks through. Use the menu bar, tray or reopen the app to restore clicks. |

### Share a break

Try **Pets → Main Pet → Ittisak (Cute)**, then open **Pets** and check
**Sardaar (Real)**. Their shared animations work in either main pet order.

```text
Rest side by side for 5 seconds ─┐
Work at desks for 10 seconds ───┼→ snack or shoulder rub → return
Choose Break on either wheel ───┘
```

The scenes alternate and last four seconds. Both pets keep their spots
and their individual work settings. Moving the pointer interrupts an
automatic rest break. A pet in Sleep Mode stays asleep. A single working
portrait can also show its partner visiting for a break.

## Make one cartoon from several photos

1. Choose **Make a Cartoon…** and select up to six local JPG or PNG photos
   of the same person. Mac also accepts HEIC and HEIF. On Linux the editor
   opens in your browser.
2. Select each thumbnail and align the oval with the face. Miso combines
   samples from the photos to suggest skin, hair and clothing colors.
   Adjust the face shape, hair, outfit and accessories yourself, then
   preview the animation.
3. Save the cartoon for your platform.
   - **Mac** — Name and save it directly in Miso.
   - **Linux** — Export the PNG. Right-click the pet, choose
     **Import Cartoon…** and select that PNG.

Miso switches to your cartoon and keeps it on the menu for future sessions.
The PNG contains only the drawn poses. The source photos stay on your device.

## Use pictures for one session

**Choose Pictures…** makes a single image bounce after the pointer.
JPGs keep their backgrounds. Use a transparent PNG for a cutout.
For a walk cycle, select 2–16 pictures together. Use equal-sized canvases,
face right, align the feet and number the files in order, such as
`01.png`, `02.png`. The first frame appears at rest.

## Local files and sharing

Choose **Shots** on the wheel or **Recent Screenshots…** in the menu to see
up to five local screenshots, newest first by modification time. Choose a
thumbnail to open it or press Escape to dismiss. Miso checks existing files
when you open the menu. It does not take screenshots or upload pictures.

| Platform | Screenshot locations | Saved cartoons and optional character packs |
| --- | --- | --- |
| Mac | Configured screenshot folder, usually Desktop. macOS may request access. | `~/Library/Application Support/Miso/Pets/` |
| Linux | `Pictures/Screenshots` and common screenshot names in Pictures, Desktop and Home | `pets/` inside the extracted Miso folder |

To add a pack manually, put its PNG sheets in the folder above. Relaunch
on Mac or reopen the controls on Linux. Each filename becomes a menu label.
Check the contents of the pets folder before sharing a pack with others.

## Updates

Install version 1.2 or later once to get update notices. While running,
Miso checks public GitHub release information daily by default. When a
newer stable release includes your platform, choose **View Release** to
visit GitHub or **Later** to dismiss. You choose when to download and
install. Right-click for **Check for Updates…** or to disable automatic
checks. No photos, cartoon files or screenshot names are sent.

Quit the old copy before upgrading. On Mac, replace the app and keep
your local cartoons in Application Support. On Linux, extract into a
fresh folder and copy only your own cartoons from the old `pets/` folder.
Keep the two new Ittisak and Sardaar sheets for the latest animations.

## Development

From this directory, use the following commands.

- `./mac/build.sh` builds a locally signed universal app with Xcode command
  line tools. Launch it with `open build/Miso.app`.
- `./tests/run.sh` checks shared movement, group behavior, wheel selection
  and, on Mac, image loading, clicks and screenshot menus using test files.
- `sh tests/installer.sh` and `python3 -I tests/updates.py` run offline
  Linux dependency and release checks.
- `node tests/maker.cjs` uses Playwright and Chrome offline to test
  multiple references, all six previews, PNG export and 16 gaze frames.
- `node art/render.cjs` regenerates the animal sheets and Mac icon with
  Node, Playwright and Chrome. Icon generation requires macOS.
- `node art/bed.cjs` regenerates the mat and pillow with the same tools.
- `node art/work.cjs` regenerates the shared desk and laptop strip.
- `node art/wheel.cjs` regenerates the action wheel and hover states.
- `node art/affection.cjs` regenerates the animated hearts and sparkles.
- `./linux/package.sh` creates a source ZIP. Pass a directory containing
  `miso-x86_64` and `miso-aarch64` to bundle executables.

For an illustrated build, pass the directory of approved sheets as the
first argument to `./mac/build.sh` or the second argument to
`./linux/package.sh`. Run `MISO_TEST_APP=build/Miso.app ./tests/run.sh`
on Mac to exercise the pair. Keep original reference photos private.

For future releases, increment the version in `mac/Info.plist` and
`linux/updates.py`, update the version fixtures in the tests and publish
a stable GitHub release tagged `vX.Y.Z`. Keep the download names
`Miso-Mac.zip` and `Miso-Linux.zip` so existing copies recognize the update.

A character sheet is a transparent PNG with 16 columns of 320 × 256 cells
facing right. The first five rows show idle, slow movement, fast movement,
catching the pointer and sleep. The sixth adds 16 gaze directions clockwise
from the right. The seventh shows a complete desk scene at eight frames
per second. Rows eight and nine form a pair of shared break scenes at four
frames per second. Row ten adds a greeting at the desk.
Supported heights are 1280, 1536, 1792, 2304 and 2560 pixels,
all 5120 pixels wide. Pets with five or six rows and ordinary pictures
use the shared laptop desk.
