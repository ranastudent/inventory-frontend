#!/usr/bin/env bash
# Installs the APK on the running emulator, launches it and checks the web app appears.
# Writes screenshot.png, ui.xml and logcat.txt into $OUT.
set -u
APK="$1"; PKG="${2:-com.stocksathi.app}"; OUT="${3:-emulator-out}"
mkdir -p "$OUT"
adb wait-for-device
adb shell 'while [ "$(getprop sys.boot_completed)" != "1" ]; do sleep 2; done'
adb shell input keyevent 82 || true
adb logcat -c || true
# A fresh emulator's Chrome shows its first-run screens; real phones have done that already.
adb shell 'echo "_ --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line'
adb shell am set-debug-app --persistent com.android.chrome || true
adb shell am force-stop com.android.chrome || true

# Taps the centre of the first UI element whose text matches $1 (regex) in $OUT/ui.xml
tap_text() {
  local b
  b=$(grep -oE "text=\"($1)\"[^>]*bounds=\"\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]\"" "$OUT/ui.xml" 2>/dev/null | head -1 | grep -oE "\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]") || return 1
  [ -n "$b" ] || return 1
  read -r x1 y1 x2 y2 <<<"$(echo "$b" | tr -c '0-9' ' ')"
  echo "Tapping '$1' at $(( (x1 + x2) / 2 )),$(( (y1 + y2) / 2 ))"
  adb shell input tap $(( (x1 + x2) / 2 )) $(( (y1 + y2) / 2 ))
}
echo "Installing $APK"
adb install -r "$APK" | tee "$OUT/install.txt"
grep -q Success "$OUT/install.txt" || { echo "::error::APK install failed"; exit 1; }
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1
ok=0
for i in $(seq 1 40); do
  sleep 6
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 && adb pull /sdcard/ui.xml "$OUT/ui.xml" >/dev/null 2>&1
  front=$(adb shell dumpsys activity activities | grep -E "mResumedActivity|topResumedActivity" | head -1)
  echo "[$i] $front"
  # The login form itself must be on screen (not just the host name in the address bar)
  if grep -qE '(text|content-desc)="(Login|Email|Password|Create account|লগইন|ইমেইল|পাসওয়ার্ড)"' "$OUT/ui.xml" 2>/dev/null; then ok=1; sleep 3; break; fi
  # Chrome first-run / sign-in / notification prompts, if the flags above did not apply
  tap_text "Use without an account|Accept &amp; continue|Accept & continue|No thanks|No, thanks|Got it|Continue|Allow" && continue
done
adb exec-out screencap -p > "$OUT/screenshot.png"
adb logcat -d > "$OUT/logcat.txt" || true
adb shell pidof "$PKG" > "$OUT/pid.txt" || true
echo "Resumed: ${front:-unknown}"
echo "App pid: $(cat "$OUT/pid.txt")"
if grep -q "AndroidRuntime: Process: $PKG" "$OUT/logcat.txt"; then echo "::error::App crashed"; grep -B2 -A20 "Process: $PKG" "$OUT/logcat.txt" | head -40; exit 1; fi
[ -s "$OUT/pid.txt" ] || { echo "::error::App is not running"; exit 1; }
[ "$ok" = 1 ] || { echo "::error::The StockSathi login page did not appear on screen"; exit 1; }
echo "Emulator test passed: app launched and the StockSathi login page is visible"
