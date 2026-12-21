#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
export PATH="$PWD/node_modules/.bin:$PATH"

log() {
  if [ -t 2 ] && [ -z "${NO_COLOR:-}" ] && [ "${TERM:-}" != dumb ]; then
    printf '\033[1;%sm%s\033[0m %s\n' "$1" "$2" "$3" >&2
  else
    printf '%s %s\n' "$2" "$3" >&2
  fi
}

step() { log 36 '›' "$*"; }
success() { log 32 '✓' "$*"; }
warn() { log 33 '!' "$*"; }
fail() { log 31 '✗' "$*"; exit 1; }

mobile() {
  case "${DEVICE:-}" in
    ios|android) step "[$DEVICE] $1" ;;
    *) fail "Set DEVICE to ios or android." ;;
  esac
}

eas() {
  npx eas-cli@latest "$@"
}
