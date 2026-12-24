#!/usr/bin/env bash
# Starts Hik on a simulated iPhone and takes a picture every few seconds. He hiccups by himself, so a picture that never
# changes means that the game stands still. Nothing here can touch the screen; that was tried on the Android emulator.
set -eu
id=com.majidkabir.stepstephik; mkdir -p iphone
app=$(find build/Build/Products -name App.app -maxdepth 3 | head -1)
phone=$(xcrun simctl list devices available -j | python3 -c '
import json, re, sys
found = json.load(sys.stdin)["devices"]
all = [(r, d) for r, ds in found.items() if ".iOS-" in r for d in ds if d["name"].startswith("iPhone")]
plain = [x for x in all if re.search(r"\.iOS-[\d-]+$", x[0])] or all # there are also odd ones, like iOS-iPhone19-...
all = sorted(plain, key=lambda x: ([int(n) for n in re.findall(r"\d+", x[0].split(".iOS-")[1])], "Pro" in x[1]["name"]))
print({r: len(ds) for r, ds in found.items()}, file=sys.stderr)
print(all[-1][1]["udid"]); print(all[-1][0], all[-1][1]["name"], file=sys.stderr)')
xcrun simctl boot "$phone"; xcrun simctl bootstatus "$phone" -b >/dev/null
xcrun simctl install "$phone" "$app"
big() { [ "$(stat -f %z "$1")" -gt 400000 ]; } # a page that has not loaded is one flat colour
run() { # name, language, region
  pid=$(xcrun simctl launch "$phone" "$id" -AppleLanguages "($2)" -AppleLocale "$3" | awk '{print $2}'); echo "$1 pid $pid"
  for i in $(seq 20); do xcrun simctl io "$phone" screenshot "iphone/$1-0.png" >/dev/null 2>&1; big "iphone/$1-0.png" && break; sleep 2; done
  big "iphone/$1-0.png" || { echo "::error::$1: the screen stays empty"; failed=1; }
  for i in 1 2 3 4; do sleep 3; xcrun simctl io "$phone" screenshot "iphone/$1-$i.png" >/dev/null 2>&1; done
  ps -p "$pid" >/dev/null || { echo "::error::$1: the game is not running any more"; failed=1; }
  cmp -s "iphone/$1-1.png" "iphone/$1-2.png" && { echo "::error::$1: the picture stands still"; failed=1; }
  xcrun simctl terminate "$phone" "$id"; sleep 1
}
failed=
run en en en_GB; run da da da_DK; run fa fa fa_IR
for f in iphone/*.png; do sips -Z 1200 "$f" >/dev/null; done
# Crash reports of ours only: other programs on the machine have them too.
find ~/Library/Logs/DiagnosticReports "$HOME/Library/Developer/CoreSimulator/Devices/$phone/data/Library/Logs" -name '*.ips' 2>/dev/null | while read -r f; do echo "report: $(basename "$f")"; done
ours=$(grep -rl --include='*.ips' "$id" ~/Library/Logs/DiagnosticReports 2>/dev/null || true)
[ -z "$ours" ] || { echo "::error::Hik crashed"; echo "$ours" | while read -r f; do cp "$f" iphone/; done; failed=1; }
[ -z "$failed" ]
