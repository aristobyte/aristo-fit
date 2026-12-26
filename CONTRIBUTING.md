# Contributing to Aristo Fit

Use the GitHub issue templates to report a bug, propose a feature, or suggest an improvement. Include enough context to reproduce the issue and remove personal fitness data from logs and screenshots.

## Local setup

Fork and clone the repository, then follow the [local development setup](README.md#local-development) and run `yarn verify` using Node and Yarn versions specified there. You do not need access to AristoByte's Expo account to run verification or local development. For cloud builds, configure [your own EAS project](README.md#eas-builds-from-forks).

## Pull requests

Keep each pull request focused on one change. Describe what changed, link any related issue, and include verification steps. Run `yarn lint`, `yarn typecheck`, and `yarn test` before opening the pull request.
