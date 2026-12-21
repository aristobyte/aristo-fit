#!/bin/sh
. "$(dirname "$0")/common.sh"
mobile "Listing devices"
case "$DEVICE" in
  ios) 
    xcrun xctrace list devices ;;
  android) 
    adb devices -l ;;
esac
