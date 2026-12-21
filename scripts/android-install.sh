#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
if [ ! -s dist/aristo-fit.apk ]; then
  echo "Run yarn android:apk first to build dist/aristo-fit.apk." >&2
  exit 1
fi
if [ "$#" -gt 1 ]; then
  echo "Usage: yarn android:install [device-serial]" >&2
  exit 1
fi
if [ "$#" -eq 1 ]; then
  export ANDROID_SERIAL="$1"
fi

app=$(node -p 'require("./app.json").expo.android.package')
adb install -r dist/aristo-fit.apk
adb shell am start -W -n "$app/.MainActivity"
