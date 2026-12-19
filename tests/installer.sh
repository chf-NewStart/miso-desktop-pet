#!/bin/sh
# Offline integration checks. The installer sees only our mock commands and
# basic shell utilities. All binaries, including the launch target, are fakes.
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d "${TMPDIR:-/tmp}/miso-installer.XXXXXX")
trap 'rm -rf "$tmp"' 0
trap 'exit 1' HUP INT TERM
app="$tmp/Miso for Linux"
tools="$tmp/tools"
mkdir -p "$app/bin" "$app/build" "$app/linux" "$tools"
cp install.sh run.sh "$app/"
for tool in sh dirname basename cat grep sed awk tr sort cut head tail wc cp ln; do
    ln -s "$(command -v "$tool")" "$tools/$tool"
done

cat > "$tmp/mock" <<'MOCK'
#!/bin/sh
set -eu
cmd=${0##*/}
echo "$cmd $*" >> "$TEST_ROOT/log"
case "$cmd" in
    uname) if [ "${1:-}" = -m ]; then echo x86_64; else echo Linux; fi ;;
    id) echo 1000 ;;
    dpkg) echo arm64 ;;
    dpkg-query)
        case "$3" in
            librsvg2-common:arm64)
                if [ "$RUNTIME" = foreign ] && ! [ -f "$TEST_ROOT/installed" ]; then exit 1; fi
                echo installed ;;
            librsvg2-common) printf 'installedinstalled' ;;
            ca-certificates) echo installed ;;
            *) exit 1 ;;
        esac ;;
    python3) exit 0 ;;
    ldd)
        [ "${LC_ALL:-}" = C ] || echo 'ldd needs LC_ALL=C' >> "$TEST_ROOT/unexpected"
        if [ "$RUNTIME" = abi ]; then
            echo "$1: /lib/libc.so.6: version 'GLIBC_2.35' not found (required by $1)" >&2
            exit 1
        elif [ "$RUNTIME" = ready ] || { [ "$RUNTIME" != unresolved ] && [ -f "$TEST_ROOT/installed" ]; }; then
            echo 'libgtk-3.so.0 => /lib/libgtk-3.so.0 (0x1234)'
        else
            echo 'libgtk-3.so.0 => not found'
        fi ;;
    apt-cache)
        if [ "$2" = libgtk-3-0t64 ] && [ "$GTK" = legacy ]; then exit 100; fi
        echo "Package: $2" ;;
    sudo)
        [ "${1:-}" != -- ] || shift
        case "$1" in
            apt-get|dnf|pacman|zypper) exec "$@" ;;
            *) exit 97 ;;
        esac ;;
    apt-get|dnf|pacman|zypper)
        if [ "$RUNTIME" = failed ]; then exit 100; fi
        case " $* " in
            *" install "*|*" -S "*)
                : > "$TEST_ROOT/installed"
                for pkg do
                    case "$pkg" in
                        gcc) tool=cc ;;
                        make|pkg-config) tool=$pkg ;;
                        *) continue ;;
                    esac
                    [ -e "$TEST_ROOT/tools/$tool" ] || ln -s "$TEST_ROOT/mock" "$TEST_ROOT/tools/$tool"
                done ;;
        esac ;;
    pkg-config)
        [ "$*" = "--atleast-version=3.22 gtk+-3.0" ] || exit 1
        [ "$RUNTIME" != headers ] || [ -f "$TEST_ROOT/installed" ] ;;
    make) cp "$TEST_ROOT/mock" build/miso ;;
    *) echo "Unexpected command: $cmd $*" >> "$TEST_ROOT/unexpected"; exit 98 ;;
esac
MOCK
chmod +x "$tmp/mock"
for tool in uname id ldd apt-cache sudo apt-get chmod python3 dpkg dpkg-query; do
    ln -s "$tmp/mock" "$tools/$tool"
done
binary="$app/bin/miso-x86_64"
cp "$tmp/mock" "$binary"

fail() {
    echo "FAIL $case_name — $*" >&2
    cat "$tmp/out" "$tmp/log" "$tmp/unexpected" >&2
    exit 1
}
expect_output() { grep -Fq -e "$1" "$tmp/out" || fail "missing output $1"; }
expect_command() { grep -Fq -e "$1" "$tmp/log" || fail "missing command $1"; }
expect_no_changes() {
    if grep -Eq '^(sudo|apt-get|dnf|pacman|zypper|make|chmod) ' "$tmp/log"; then fail "unexpected changes"; fi
}
runtime=ready
gtk=t64
run_case() {
    expected=$1
    reply=$2
    shift 2
    case_name="$runtime $gtk $* (answer '$reply')"
    : > "$tmp/log"
    : > "$tmp/unexpected"
    rm -f "$tmp/installed"
    printf '%s\n' "$reply" > "$tmp/input"
    actual=ok
    (cd "$app" && env -i PATH="$tools" HOME="$tmp" TEST_ROOT="$tmp" RUNTIME="$runtime" GTK="$gtk" \
        DISPLAY=:999 XDG_SESSION_TYPE=x11 sh "$@") < "$tmp/input" > "$tmp/out" 2>&1 || actual=error
    [ ! -s "$tmp/unexpected" ] || fail "unexpected command or launch"
    [ "$actual" = "$expected" ] || fail "expected $expected, got $actual"
}

run_case ok '' install.sh --check
expect_no_changes
run_case ok '' run.sh --check
expect_no_changes
run_case ok '' install.sh
expect_no_changes
expect_command 'librsvg2-common:arm64'
runtime=foreign
run_case error y install.sh --check
expect_output 'librsvg2-common'
expect_no_changes

runtime=missing
run_case error y install.sh --check
expect_output libgtk-3-0t64
expect_no_changes
for answer in '' n; do
    run_case error "$answer" install.sh
    expect_output libgtk-3-0t64
    expect_output '[y/N]'
    expect_no_changes
done
run_case error y run.sh
expect_output 'sh install.sh'
expect_no_changes
rm "$tools/apt-get"
run_case error y install.sh
expect_output "distribution's package manager"
expect_no_changes
for manager in dnf pacman zypper; do
    ln -s "$tmp/mock" "$tools/$manager"
    case "$manager" in
        dnf) request='dnf install gtk3' ;;
        pacman) request='pacman -S --needed gtk3' ;;
        zypper) request='zypper install libgtk-3-0' ;;
    esac
    run_case error y install.sh --check
    expect_output "Proposed command: $request"
    expect_no_changes
    run_case ok y install.sh
    expect_command "sudo $request"
    [ -f "$tmp/installed" ] || fail "expected mock $manager installation"
    rm "$tools/$manager"
done
ln -s "$tmp/mock" "$tools/apt-get"
rm "$tools/sudo"
run_case error y install.sh
expect_output 'administrator'
expect_no_changes
ln -s "$tmp/mock" "$tools/sudo"

for gtk in t64 legacy; do
    package=libgtk-3-0t64
    if [ "$gtk" = legacy ]; then package=libgtk-3-0; fi
    run_case ok y install.sh
    expect_command 'sudo apt-get'
    grep -Eq "^apt-get (.* )?install (.* )?$package( |$)" "$tmp/log" || fail "expected $package"
    [ "$(grep -c '^ldd ' "$tmp/log")" -ge 2 ] || fail 'runtime was not rechecked'
done

runtime=failed
run_case error y install.sh
expect_output 'Package installation failed'
runtime=unresolved
run_case error y install.sh
expect_command 'sudo apt-get'
expect_output 'Still missing after installation'

runtime=ready
run_case error y install.sh --check --build
expect_no_changes
for pkg in gcc libc6-dev make pkg-config; do expect_output "$pkg"; done
run_case ok y install.sh --build
expect_command 'make -s -C linux'

# Mock an installed pkg-config without usable headers. When pkg-config is
# absent the installer may also find GTK headers on the host filesystem.
runtime=headers
run_case error y install.sh --build --check
expect_output 'Missing packages: libgtk-3-dev'
expect_no_changes
run_case ok y install.sh --build
expect_command 'apt-get install --no-install-recommends libgtk-3-dev'
expect_command 'make -s -C linux'
runtime=abi
run_case ok '' install.sh --check
expect_command 'pkg-config --atleast-version=3.22 gtk+-3.0'
expect_no_changes
rm "$binary"
run_case ok '' install.sh --check
expect_command 'pkg-config --atleast-version=3.22 gtk+-3.0'
expect_no_changes
echo 'Offline Linux installer checks passed.'
