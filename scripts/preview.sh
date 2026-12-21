#!/bin/sh
. "$(dirname "$0")/common.sh"
mobile "Building a preview with EAS"
eas build --platform "$DEVICE" --profile preview "$@"
