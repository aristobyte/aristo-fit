LAST_GIT_COMMIT_MESSAGE="$(git log --format=%B -n 1)"
npx eas-cli update:configure
npx eas-cli update --branch preview --message "${LAST_GIT_COMMIT_MESSAGE}"
