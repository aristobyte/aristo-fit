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

# Repair generated CocoaPods links for the local iOS development build.
# React Native codegen can regenerate its headers without restoring these links.
if [ "${ARISTO_IOS_DEV:-}" = 1 ] && [ -d ios/Pods ]; then
  for target in ReactCodegen ReactAppDependencyProvider; do
    public="ios/Pods/Headers/Public/$target"
    support="../../../Target Support Files/$target"
    for file in "$target.modulemap" "$target-umbrella.h"; do
      if [ ! -s "$public/$file" ]; then
        if [ ! -s "$public/$support/$file" ]; then
          warn "Regenerating React Native codegen pod support files…"
          (cd ios && pod install --deployment)
        fi
        [ -s "$public/$support/$file" ] || fail "Missing generated pod support file: $file"
        if [ -s "$public/$file" ]; then
          continue
        fi
        warn "Restoring $target public header link: $file"
        ln -sfn "$support/$file" "$public/$file"
      fi
    done
  done
fi
