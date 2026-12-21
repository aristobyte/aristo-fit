#!/bin/sh
. "$(dirname "$0")/common.sh"
mobile "Publishing an EAS Update to preview"
[ "$#" -le 1 ] || fail 'Pass the update message as a single quoted argument.'
message=${1:-}
if [ -z "$message" ]; then
  message=$(git log -1 --format=%B)
fi
eas update --platform "$DEVICE" --branch preview --input-dir "dist/updates/$DEVICE" --message "$message"
success "Published the $DEVICE preview update"
