#!/bin/sh
. "$(dirname "$0")/common.sh"
mobile "Installing Aristo Fit"
[ "$#" -le 1 ] || fail "Usage: yarn $DEVICE:install [device-id]"

if [ "$DEVICE" = android ]; then
  [ -s dist/aristo-fit.apk ] || fail "Run yarn android:apk first."
  if [ "$#" -eq 1 ]; then
    export ANDROID_SERIAL="$1"
  fi
  app=$(node -p 'require("./app.json").expo.android.package')
  adb install -r dist/aristo-fit.apk
  adb shell am start -W -n "$app/.MainActivity"
else
  [ -n "${1:-}" ] || fail "Run yarn ios:devices, then yarn ios:install DEVICE_ID."
  [ -s dist/aristo-fit.ipa ] || fail "Run yarn ios:ipa first."
  work=$(mktemp -d)
  trap 'rm -rf "$work"' EXIT
  unzip -q dist/aristo-fit.ipa 'Payload/*.app/*' -d "$work"
  set -- "$1" "$work"/Payload/*.app
  [ "$#" -eq 2 ] && [ -d "$2" ] || fail "Expected one app in the IPA."
  app=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$2/Info.plist")
  xcrun devicectl device install app --device "$1" "$2"
  xcrun devicectl device process launch --device "$1" "$app"
fi
success "Launched Aristo Fit on $DEVICE"
