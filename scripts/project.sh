#!/bin/sh
. "$(dirname "$0")/common.sh"
task=${1:?Missing project command}
shift
step "$task"
case "$task" in
  start) 
    exec expo start "$@" ;;
  lint)
    expo lint
    exec eslint __tests__ jest.config.js services screens context hooks content models types icons illustrations "$@"
    ;;
  typecheck) 
    exec tsc --noEmit "$@" ;;
  test) 
    exec jest "$@" ;;
  test:services|test:components|test:database)
    exec jest --selectProjects "${task#test:}" --watchman=false "$@" ;;
  test:watch|test:coverage) 
    exec jest "--${task#test:}" "$@" ;;
  test:ci) 
    exec jest --ci --runInBand "$@" ;;
  verify)
    for check in lint typecheck test:ci; do
      sh ./scripts/project.sh "$check" || fail "$check failed"
    done
    success "All checks passed"
    ;;
  postinstall) 
    exec husky ;;
  *) 
    fail "Unknown project command $task" ;;
esac
