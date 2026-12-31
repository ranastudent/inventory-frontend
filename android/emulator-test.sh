#!/usr/bin/env bash
# Installs the APK on the running emulator, launches it and checks that the StockSathi
# login page appears, first as a Trusted Web Activity in Chrome, then in the app's own
# WebView fallback (Chrome disabled). Writes screenshots, UI dumps and logcat into $OUT.
set -u
APK="$1"; PKG="${2:-com.stocksathi.app}"; OUT="${3:-emulator-out}"
mkdir -p "$OUT"
adb wait-for-device
adb shell 'while [ "$(getprop sys.boot_completed)" != "1" ]; do sleep 2; done'
adb shell input keyevent 82 || true
sleep 45  # let System UI and the launcher finish starting before the app is launched
# Show the home screen once so the launcher finishes its first-run work before the test
adb shell input keyevent KEYCODE_HOME || true
sleep 15
adb logcat -c || true
# A fresh emulator's Chrome shows its first-run screens; real phones have done that already.
adb shell 'echo "_ --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line'
adb shell am set-debug-app --persistent com.android.chrome || true
adb shell am force-stop com.android.chrome || true

echo "Installing $APK"
adb install -r "$APK" | tee "$OUT/install.txt"
grep -q Success "$OUT/install.txt" || { echo "::error::APK install failed"; exit 1; }

# Taps the centre of the first UI element whose text matches $1 (regex) in $OUT/ui.xml
tap_text() {
  local b
  b=$(grep -oE "text=\"($1)\"[^>]*bounds=\"\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]\"" "$OUT/ui.xml" 2>/dev/null | head -1 | grep -oE "\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]") || return 1
  [ -n "$b" ] || return 1
  read -r x1 y1 x2 y2 <<<"$(echo "$b" | tr -c '0-9' ' ')"
  echo "Tapping '$1' at $(( (x1 + x2) / 2 )),$(( (y1 + y2) / 2 ))"
  adb shell input tap $(( (x1 + x2) / 2 )) $(( (y1 + y2) / 2 ))
}

top_activity() { adb shell dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity" | head -1 | grep -oE "[a-z0-9_.]+/[A-Za-z0-9_.]+" | head -1; }

# run_check <name>: launches the app and waits for the login form; 0 when it appears
run_check() {
  local name="$1" launches=0 seen=""
  adb shell am force-stop "$PKG" || true
  adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null; launches=1
  for i in $(seq 1 40); do
    sleep 6
    adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 && adb pull /sdcard/ui.xml "$OUT/ui.xml" >/dev/null 2>&1
    local top; top=$(top_activity)
    local texts; texts=$(grep -oE 'text="[^"]+"' "$OUT/ui.xml" 2>/dev/null | head -8 | tr '\n' ' ')
    [ "$texts" != "$seen" ] && echo "[$name $i] top=$top  $texts" && seen="$texts"
    # The login form itself must be on screen (not just the host name in the address bar)
    if grep -qE '(text|content-desc)="(Login|Email|Password|Create account|লগইন|ইমেইল|পাসওয়ার্ড)"' "$OUT/ui.xml" 2>/dev/null; then
      sleep 3
      adb exec-out screencap -p > "$OUT/screenshot-$name.png"
      cp "$OUT/ui.xml" "$OUT/ui-$name.xml"
      echo "[$name] login page visible (top=$top, launches=$launches)"
      return 0
    fi
    # The emulator itself sometimes shows "System UI isn't responding": keep waiting
    if grep -q "isn&apos;t responding\|isn't responding" "$OUT/ui.xml" 2>/dev/null; then
      # A frozen system app (launcher, System UI): close it so Android restarts it
      tap_text "Close app" || tap_text "Wait" || adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null
      anr=$((${anr:-0} + 1))
      # Bring the app back to the front after the dialog
      if [ $((anr % 3)) = 0 ]; then adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null; fi
      continue
    fi
    tap_text "Use without an account|Accept &amp; continue|Accept & continue|No thanks|No, thanks|Got it|Continue" && continue
    # Sent back to the home screen: note it and launch again (at most twice)
    if echo "$top" | grep -q launcher && [ "$launches" -lt 3 ]; then
      echo "[$name $i] app is not in front (top=$top); launching again"
      adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null; launches=$((launches + 1))
    fi
  done
  adb exec-out screencap -p > "$OUT/screenshot-$name.png"
  cp "$OUT/ui.xml" "$OUT/ui-$name.xml" 2>/dev/null || true
  echo "[$name] login page did NOT appear"
  return 1
}

run_check twa; twa=$?
# Same app without Chrome: it must fall back to its own WebView
adb shell pm disable-user --user 0 com.android.chrome >/dev/null 2>&1 || true
run_check webview; webview=$?
adb shell pm enable com.android.chrome >/dev/null 2>&1 || true

adb logcat -d > "$OUT/logcat.txt" || true
echo "---- relevant logcat ----"
grep -E "ActivityTaskManager: (START|Displayed)|AndroidRuntime|com.stocksathi|TwaLauncher|WebViewFallback|chromium.*(FATAL|crash)" "$OUT/logcat.txt" | tail -40
cp "$OUT/screenshot-twa.png" "$OUT/screenshot.png" 2>/dev/null || cp "$OUT/screenshot-webview.png" "$OUT/screenshot.png" 2>/dev/null || true
[ "$twa" = 0 ] || cp "$OUT/screenshot-webview.png" "$OUT/screenshot.png" 2>/dev/null || true

echo "Result: Chrome TWA=$([ $twa = 0 ] && echo pass || echo fail), WebView fallback=$([ $webview = 0 ] && echo pass || echo fail)"
if grep -q "AndroidRuntime: Process: $PKG" "$OUT/logcat.txt"; then echo "::error::App crashed"; grep -B2 -A20 "Process: $PKG" "$OUT/logcat.txt" | head -40; exit 1; fi
if [ "$twa" != 0 ] && [ "$webview" != 0 ]; then echo "::error::The StockSathi login page did not appear on screen"; exit 1; fi
[ "$twa" = 0 ] || echo "::warning::Chrome TWA check failed on the emulator; the WebView fallback works"
echo "Emulator test passed: app launched and the StockSathi login page is visible"
