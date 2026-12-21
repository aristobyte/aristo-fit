#!/bin/sh
. "$(dirname "$0")/common.sh"

header=ios/Pods/Headers/Public/ExpoSQLite/sqlite3.h
source=node_modules/expo-sqlite/ios/sqlite3.c

# Yarn can replace node_modules while CocoaPods still links to its generated SQLite files.
if [ -L "$header" ] && { [ ! -s "$header" ] || [ ! -s "$source" ]; }; then
  warn "Restoring Expo SQLite sources with CocoaPods…"
  (cd ios && pod install --deployment)
fi

# Clang can cache a module built against the system header while the link was broken.
umbrella=ios/Pods/Headers/Public/ExpoSQLite/ExpoSQLite-umbrella.h
if [ -f "$umbrella" ] && [ "$header" -nt "$umbrella" ]; then
  touch "$umbrella"
fi
