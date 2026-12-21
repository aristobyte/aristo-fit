#!/bin/sh
. "$(dirname "$0")/common.sh"
mobile "Opening simulator or waking emulator"
case "$DEVICE" in
  ios) 
    open -a Simulator ;;
  android) 
    adb -e shell input keyevent KEYCODE_WAKEUP ;;
esac
