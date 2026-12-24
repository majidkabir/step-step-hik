#!/usr/bin/env bash
# Installs the APK, starts it, goes through the beginning of the story, solves the first page, and checks that it draws,
# that it stays in front, and that nothing crashed. The machine is slow, so it waits instead of guessing.
set -eu
app=com.majidkabir.stepstephik
mkdir -p emulator
fail() { echo "::error::$1"; shot 9-failed || true; adb logcat -d > emulator/log.txt; exit 1; }
shot() { adb exec-out screencap -p > "emulator/$1.png"; }
in_front() { adb shell dumpsys activity activities | grep -E "(top|m)ResumedActivity" | grep -q "$app"; }
# A page that has not loaded is one flat colour and packs down to almost nothing.
drawn() { [ "$(stat -c %s "emulator/$1.png")" -gt 150000 ]; }
adb shell settings put secure immersive_mode_confirmations confirmed # Android's own first-time note
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
for _ in $(seq 30); do load=$(adb shell cat /proc/loadavg | cut -d. -f1); [ "$load" -lt 4 ] && break; sleep 5; done
adb logcat -c
adb shell am start -W -n "$app/.MainActivity"
for i in $(seq 30); do shot 1-title; drawn 1-title && break; sleep 2; done
drawn 1-title || fail "The screen is still empty after a minute"
started=$(adb shell pidof "$app" || true)
adb shell input tap 540 1200; sleep 5; shot 2-story
for _ in 1 2 3 4 5; do adb shell input tap 540 700; sleep 5; done; shot 3-first-page
for _ in 1 2; do adb shell input swipe 300 1500 700 1500 250; sleep 4; done; shot 4-after-two-steps
adb shell input tap 960 2250; sleep 5; shot 5-next
for _ in 1 2 3 4; do adb shell input swipe 300 1500 700 1500 250; sleep 4; in_front || fail "The game left the screen"; done; shot 6-hiccup
adb shell input keyevent KEYCODE_BACK; sleep 4; shot 7-pages; in_front || fail "Back left the game instead of opening the pages"
adb logcat -d > emulator/log.txt
[ "$(adb shell pidof "$app" || true)" = "$started" ] || fail "The game stopped or started again by itself"
if grep -E "net::ERR_|FATAL EXCEPTION|Uncaught|Renderer process.*crash" emulator/log.txt; then fail "See emulator/log.txt"; fi
