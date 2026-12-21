#!/bin/sh
. "$(dirname "$0")/common.sh"
mobile "Launching Aristo Fit"
if [ "$DEVICE" = ios ]; then
  sh ./scripts/check-ios-pods.sh
fi
if [ "${1:-}" = release ]; then
  shift
  case "$DEVICE" in
    ios) set -- --configuration Release --device "$@" ;;
    android) set -- --variant release --device "$@" ;;
  esac
fi
exec expo "run:$DEVICE" "$@"
