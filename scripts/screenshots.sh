#!/bin/bash
# README screenshots: the normal app on an emulator, receiving real (random-data) files from the
# laptop page in a real browser. Usage: screenshots.sh <apk>
set -eu
PKG=dev.basalt.relay; OUT=$PWD/screenshots; FILES=$(mktemp -d)
mkdir -p "$OUT"
adb wait-for-device
# Let the emulator settle, and never let a "not responding" pop-up cover a picture.
adb shell settings put global hide_error_dialogs 1
sleep 30
adb install -r -g "$1"

adb shell settings put global sysui_demo_allowed 1
demo() { adb shell am broadcast -a com.android.systemui.demo -e command "$@" >/dev/null; }
clean_bar() {
  demo enter
  demo clock -e hhmm 1030
  demo battery -e level 100 -e plugged false
  demo network -e mobile hide -e wifi show -e level 4 -e fully true
  demo notifications -e visible false
}
snap() { clean_bar; sleep 2; adb exec-out screencap -p > "$OUT/$1.png"; echo "took $1"; }

# tap <text or label>: waits up to a minute for it, then taps the last match.
tap() {
  local xy
  for i in $(seq 1 20); do
    adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 && adb pull /sdcard/ui.xml /tmp/ui.xml >/dev/null 2>&1 || true
    xy=$(python3 - "$1" <<'PY'
import html, re, sys
hit = None
for n in re.findall(r'<node [^>]*>', open('/tmp/ui.xml', encoding='utf-8', errors='ignore').read()):
    names = [html.unescape(v) for v in re.findall(r' (?:text|content-desc)="([^"]*)"', n)]
    if sys.argv[1] in names:
        x1, y1, x2, y2 = map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n).groups())
        hit = ((x1 + x2) // 2, (y1 + y2) // 2)
if hit: print(*hit)
PY
)
    if [ -n "$xy" ]; then adb shell input tap $xy; sleep 2; return 0; fi
    sleep 2
  done
  echo "::error::could not find '$1'"; adb exec-out screencap -p > "$OUT/problem.png"; exit 1
}
open_app() { adb shell am force-stop $PKG; sleep 1; adb shell am start -W -n $PKG/.MainActivity >/dev/null; sleep 8; }

make_file() { head -c "$2" /dev/urandom > "$FILES/$1"; }
make_file "Flat agreement.pdf" 1843200
make_file "Project report.docx" 3250585
make_file "Family photos.zip" 48234496
make_file "Wedding video.mp4" 190840832

open_app
tap "Skip"
tap "Receive. Show a QR code for phones and laptops."
sleep 6
snap receive
tap "Pairing QR code. Tap to show it full screen."
sleep 2
adb exec-out screencap -p > /tmp/qr.png
URL=$(python3 e2e/read_qr.py /tmp/qr.png | tail -1)
adb shell input keyevent KEYCODE_BACK; sleep 2
adb forward tcp:18765 tcp:8765 >/dev/null

node scripts/laptop.mjs "$URL" 18765 "$FILES" "$OUT" & LAPTOP=$!
for i in $(seq 1 240); do [ -f "$OUT/sent" ] && break; kill -0 $LAPTOP 2>/dev/null || exit 1; sleep 1; done
# Share the text back, so the laptop page has something from the phone too.
for i in 1 2 3; do adb shell input swipe 540 1900 540 500 300; sleep 1; done
tap "Received text. Tap to copy."
for i in 1 2 3; do adb shell input swipe 540 700 540 1300 300; sleep 1; done
tap "Clipboard"
for i in 1 2 3 4; do adb shell input swipe 540 1900 540 500 300; sleep 1; done
sleep 3; clean_bar
touch "$OUT/shared"
wait $LAPTOP
rm -f "$OUT/sent" "$OUT/shared"

adb shell input keyevent KEYCODE_BACK; sleep 3
open_app; snap home
tap "History"; sleep 3; snap history
tap "Settings"; sleep 3; snap settings
adb shell cmd uimode night yes; sleep 2
open_app; snap home-dark
tap "History"; sleep 3; snap history-dark
tap "Home"; tap "Receive. Show a QR code for phones and laptops."; sleep 6; snap receive-dark
adb logcat -d | grep -E "FATAL EXCEPTION|ReactNativeJS.*Error" | head -20 || true
ls -la "$OUT"
