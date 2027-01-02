# Changelog

Notable user-facing and contributor changes are recorded here. An entry marked as a release candidate is prepared but not yet published; the source and GitHub Releases can differ during release preparation. See [GitHub Releases](https://github.com/aristobyte/aristo-fit/releases) for downloadable packages.

## Unreleased

No changes recorded after the 1.1.0 release candidate.

## [1.1.0](docs/releases/v1.1.0.md) - release candidate

### Added

- Coffee logging with size selection and configurable milk share.
- Russian in-app localization.
- 65 illustrated fixed-bar exercises, including hangs, pull-ups and low-bar variations.
- A daily dashboard combining nutrition, workouts and meals, including clear empty-day actions.
- Fork-specific Expo/EAS onboarding, contributor guidance and third-party asset inventory.
- GitHub Actions verification for lint, type checking, all three Jest projects and store metadata.
- Versioned Android preview QR code, iOS Simulator notice and platform-specific installation guidance.

### Changed

- Align local development and EAS with Node 22.23.3 and Yarn Classic 1.22.22.
- Remove unused bundled SF Pro font assets; use native system fonts.
- Clarify Android and iOS bug-report information.
- Add subtle press, tab, list and progress motion with Reduce Motion support where implemented.
- Improve regression coverage for coffee servings, daily dashboard and language/exercise data.

### Fixed

- Shorter 250 ms log-sheet slide to reduce delayed tap interception; rapid dismissal still needs device verification.
- Improve generated CocoaPods preflight checks and broken public header link recovery.

See the [full release notes](docs/releases/v1.1.0.md).

## [1.0.0](https://github.com/aristobyte/aristo-fit/releases/tag/v1.0.0) - 2026-12-22

Initial public beta.

- Offline-first calorie, nutrient, water, weight and exercise logging.
- Personalised goals and meal/workout plans, 304 recipes with meal planning and a shopping list.
- Workout library, calendar, measurement tracking and milestones.
- Light/dark themes and Polish, English (UK), German and Spanish.
- On-device SQLite storage and user-initiated data export.
- Android APK and iOS Simulator builds with release notes and SHA-256 checksums.

See the [full release notes](docs/releases/v1.0.0.md) for the feature and distribution details.
