# Aristo Fit

![AristoByte banner with an orange wordmark and logo](docs/og.png)

[![Platform: iOS](https://img.shields.io/badge/platform-iOS-242424?style=for-the-badge&logo=apple)](#local-development)
[![Platform: Android](https://img.shields.io/badge/platform-Android-242424?style=for-the-badge&logo=android)](#android)
[![Expo SDK 54](https://img.shields.io/badge/Expo-SDK_54-242424?style=for-the-badge&logo=expo)](#tech-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](#tech-stack)
[![License: MIT](https://img.shields.io/badge/license-MIT-c2410c?style=for-the-badge)](LICENSE)

Aristo Fit is an offline-first fitness tracker for iOS and Android. Plan meals and workouts, log daily progress and keep your data on your device.

**Source version: v1.1.0** · [What's new](docs/releases/v1.1.0.md) · [All published releases](https://github.com/aristobyte/aristo-fit/releases)

**v1.0.0 beta downloads:** [Android APK](https://github.com/aristobyte/aristo-fit/releases/download/v1.0.0/aristo-fit-v1.0.0-android.apk) · [iOS Simulator build (macOS, not for physical devices)](https://github.com/aristobyte/aristo-fit/releases/download/v1.0.0/aristo-fit-v1.0.0-ios-simulator.tar.gz) · [Release notes and checksums](https://github.com/aristobyte/aristo-fit/releases/tag/v1.0.0)

Published binaries are snapshots of their tagged source; check the [Releases page](https://github.com/aristobyte/aristo-fit/releases) for available versions. See the [changelog](CHANGELOG.md) and [roadmap](ROADMAP.md).

[Preview](#app-preview) · [Features](#features) · [Quick start](#quick-start) · [Testing](#testing) · [Scripts](#scripts) · [Project structure](#project-structure) · [Data and privacy](#data-and-privacy) · [Accessibility](ACCESSIBILITY.md)

<a id="app-preview"></a>

## 📸 Screenshots

|                                   Nutrition & recipes                                    |                                  Training & profile                                  |
| :--------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------: |
| ![Dashboard, daily log, recipe library and shakshuka recipe](docs/preview/nutrition.gif) | ![Today’s workout, monthly training calendar and profile](docs/preview/training.gif) |

<details>
<summary>View individual screenshots</summary>

- **Nutrition** · [Dashboard](docs/preview/dashboard.png) · [Daily log](docs/preview/daily-log.png) · [Discover](docs/preview/discover.png) · [Recipe details](docs/preview/recipe.png)
- **Training** · [Workout](docs/preview/workout.png) · [Training calendar](docs/preview/training-calendar.png) · [Profile](docs/preview/profile.png)

_Captured in dark mode on an iPhone 16 Pro simulator using fictional sample data. These v1.0.0-era previews do not show every new feature in v1.1.0._

</details>

## 📸 Builds · v1.1.0 preview

| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;iOS&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; | &nbsp;&nbsp;&nbsp;&nbsp;Android&nbsp;&nbsp;&nbsp;&nbsp; |
| :--------------------------------------------------------------------------------------------------------------: | :------------------------------------------------------: |
|                                     ![iOS Build](docs/builds/v1.1.0/ios.png)                                     |     ![Android Build](docs/builds/v1.1.0/android.png)     |

These QR codes are for preview installation, separate from the published release binaries above. The iOS QR code is intentionally shared with v1.0.0. Check the installed app version and platform/device eligibility before testing.

## Features

- **Plans** — Choose fat loss, muscle gain, body recomposition, weight maintenance or endurance. Use suggested targets, enter your own or track without targets.
- **Daily dashboard and log** — Review nutrition, scheduled workouts and meals together on a selected date. Log food, water, weight, exercise and coffee; choose cup size and milk percentage, review estimated calories and edit or remove each coffee serving.
- **Kitchen** — Search by recipe or ingredient, swap planned meals, save favourites and combine ingredients into a shopping list.
- **Training** — Follow a monthly schedule, browse illustrated exercises, including 65 fixed-bar movements, and log sets, reps, load, time or distance. You can override the suggested energy estimate.
- **Profile** — Save custom meals and workouts, review measurements and track milestones with badges.
- **Settings** — Switch between light and dark themes, choose nutrient units and change the language. Polish is the default. English (UK), German, Spanish and Russian are also available.
- **Motion and accessibility** — Buttons, tabs, expandable sections and progress indicators respond with motion that respects the device's Reduce Motion setting where implemented. See the [accessibility guide](ACCESSIBILITY.md) for current support and verification limits.

## 🎨 Color Palette

| Variable      | Hex                                                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `TRANSPARENT` | <img src="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/icons/transparency.svg" width="16" height="16" alt=""> `#00000000` |
| `BLACK`       | ![](https://placehold.co/16x16/000000/000000.png) `#000000`                                                                      |
| `BRONZE`      | ![](https://placehold.co/16x16/c77740/c77740.png) `#c77740`                                                                      |
| `SILVER`      | ![](https://placehold.co/16x16/9caec2/9caec2.png) `#9caec2`                                                                      |
| `PLATINUM`    | ![](https://placehold.co/16x16/52bec9/52bec9.png) `#52bec9`                                                                      |
| `INK`         | ![](https://placehold.co/16x16/101318/101318.png) `#101318`                                                                      |
| `CHARCOAL`    | ![](https://placehold.co/16x16/231f20/231f20.png) `#231f20`                                                                      |
| `WHITE`       | ![](https://placehold.co/16x16/ffffff/ffffff.png) `#ffffff`                                                                      |
| `CRIMSON`     | ![](https://placehold.co/16x16/ed2236/ed2236.png) `#ed2236`                                                                      |
| `SCARLET`     | ![](https://placehold.co/16x16/ee412c/ee412c.png) `#ee412c`                                                                      |
| `VERMILION`   | ![](https://placehold.co/16x16/ee472a/ee472a.png) `#ee472a`                                                                      |
| `FLAME`       | ![](https://placehold.co/16x16/f05927/f05927.png) `#f05927`                                                                      |
| `PERSIMMON`   | ![](https://placehold.co/16x16/f37522/f37522.png) `#f37522`                                                                      |
| `TANGERINE`   | ![](https://placehold.co/16x16/f37723/f37723.png) `#f37723`                                                                      |
| `ORANGE`      | ![](https://placehold.co/16x16/f68c22/f68c22.png) `#f68c22`                                                                      |
| `AMBER`       | ![](https://placehold.co/16x16/f59320/f59320.png) `#f59320`                                                                      |
| `GOLD`        | ![](https://placehold.co/16x16/fbd30b/fbd30b.png) `#fbd30b`                                                                      |
| `MINT`        | ![](https://placehold.co/16x16/75dcbc/75dcbc.png) `#75dcbc`                                                                      |
| `SKY`         | ![](https://placehold.co/16x16/79caff/79caff.png) `#79caff`                                                                      |
| `ROSE`        | ![](https://placehold.co/16x16/ff94b5/ff94b5.png) `#ff94b5`                                                                      |
| `VIOLET`      | ![](https://placehold.co/16x16/bea5ff/bea5ff.png) `#bea5ff`                                                                      |

The [`Colors` enum](services/Constants.ts) uses `transparent` for `TRANSPARENT`, equivalent to `#00000000`.

## Tech Stack

- **Expo SDK 54 and React Native 0.81** for iOS and Android
- **Expo Router** for file-based navigation
- **TypeScript** with strict checking and path aliases
- **Expo SQLite** for on-device storage
- **React Native SVG, Reanimated and Gesture Handler** for illustrations, transitions and gestures
- **Jest, jest-expo and React Native Testing Library** for automated tests

## Local development

### Quick Start

Use Node **22.23.3** from [`.nvmrc`](.nvmrc) and Yarn Classic **1.22.22**, aligned with the EAS build profile. The database tests use Node's built-in SQLite module, so Node 20 cannot run the full suite.

```sh
git clone https://github.com/aristobyte/aristo-fit.git
cd aristo-fit
nvm install
nvm use
corepack enable
corepack prepare yarn@1.22.22 --activate
yarn install --frozen-lockfile
yarn verify
```

You can run the tests without a simulator, a backend or a personal profile. To run the app, build a development client for your platform.

### iOS

On macOS, install Xcode, an iOS Simulator runtime and CocoaPods. Choose one of these commands.

| Command                 | Purpose                                   |
| ----------------------- | ----------------------------------------- |
| `yarn dev:ios`          | Build and launch the app in the simulator |
| `yarn dev:ios --device` | Choose a connected iPhone or simulator    |

Both commands run [the iOS preflight check](scripts/check-ios-pods.sh). It repairs stale Expo SQLite pod links when needed. A physical iPhone also needs a signing team configured in Xcode.

### Android

Aristo Fit runs on a physical Android phone without Expo Go. Use a standalone APK for offline use or a development build for Fast Refresh.

#### Set up a local build

Install JDK 17 and Android Studio. In **SDK Manager**, install Android SDK Platform 36, Build-Tools 36.0.0, Platform-Tools, NDK 27.1.12297006 and CMake 3.22.1. The emulator is optional when using a phone.

On macOS, add these lines to `~/.zshrc` if the SDK uses the default location, then open a new terminal.

```sh
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$ANDROID_HOME/platform-tools:$PATH"
```

Check `java -version` and `adb version`. For USB installation, enable **Developer options → USB debugging** on your phone. Connect a data cable, unlock the phone, accept the prompt for your computer and run `yarn android:devices`. An authorised phone appears as `device`. See [Android's device setup guide](https://developer.android.com/studio/run/device).

#### Standalone APK

```sh
yarn android:apk
yarn android:install
```

The [build script](scripts/build.sh) runs Expo prebuild for Android, assembles the release variant, verifies its signature and copies the APK to `dist/aristo-fit.apk`. The first build needs internet access to download Gradle dependencies. The installed app includes the JavaScript bundle and assets, so you can unplug the phone and close Metro.

The [install script](scripts/install.sh) installs the most recent local APK and opens Aristo Fit. If several devices are connected, use `yarn android:install SERIAL` with the identifier from `yarn android:devices`. Rebuild before installing new changes.

You can also transfer the APK to a phone and open it in Files. Android may ask you to allow installation from that source. This route needs no USB debugging.

**Signing** — The local release variant uses Expo's generated debug keystore for testing. Use a dedicated signing key for distribution. Android can update an existing installation in place only with a compatible signature. If you see `INSTALL_FAILED_UPDATE_INCOMPATIBLE`, use the original signing key. Uninstalling erases the app's local data. The JSON export is a copy of the data, with no automatic restore.

#### Development and cloud builds

| Command                   | Purpose                                                                                  |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| `yarn dev:android`        | Compile a development build, launch it on a device or emulator and start Metro           |
| `yarn dev:android:device` | Select a connected phone or emulator for development                                     |
| `yarn android:wake`       | Wake a sleeping Android emulator without restarting the app or touching a physical phone |
| `yarn start --dev-client` | Restart Metro for an existing development build                                          |
| `yarn android:preview`    | Upload the project to EAS Build and create an installable preview APK                    |

For a cloud build, either use an authorized AristoByte account or configure [your own Expo project for your fork](#eas-builds-from-forks). Follow the signing prompts and open the resulting build link on the phone. See [Expo's APK guide](https://docs.expo.dev/build-reference/apk/).

### Everyday development

Run `yarn start` to start Metro for an installed development client. Rebuild the client after changing native dependencies or native configuration. The generated `ios/` and `android/` folders are ignored by Git. Keep native configuration in [app.json](app.json) and Expo config plugins.

For a local development profile, create `profile.local.json` in the project root using the [Profile type](types/profile.ts). [Metro](metro.config.js) resolves it in development only. The tracked fallback is [data/currentProfile.json](data/currentProfile.json). Use fictional data in shared fixtures and screenshots.

## Testing

[![CI](https://github.com/aristobyte/aristo-fit/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/aristobyte/aristo-fit/actions/workflows/ci.yml)

The `CI` workflow runs `yarn verify` and `yarn metadata` on pull requests into `master` and pushes to `master`; it requires no Expo credentials, signing keys or mobile simulator. Metadata validation checks version alignment, store listing limits and image specifications.

[Jest configuration](jest.config.js) defines three independently runnable projects. Put new `*.test.ts` or `*.test.tsx` files in the matching directory.

| Command                | Suite                               | What it checks                                                                     |
| ---------------------- | ----------------------------------- | ---------------------------------------------------------------------------------- |
| `yarn test:services`   | [Services](__tests__/services/)     | Helpers, calculations, recipes, translations, profile migration and export logic   |
| `yarn test:components` | [Components](__tests__/components/) | Screens, controls, navigation, hooks, providers, accessibility and user flows      |
| `yarn test:database`   | [Database](__tests__/database/)     | Schema upgrades, constraints, log queries and persistence against in-memory SQLite |

The component suite shares [native test setup and a screen renderer](__tests__/setup/). The database suite runs the app's SQL through a small adapter and rolls back each test. It never opens a device database. Node 22 may print an experimental SQLite warning.

### Run a focused test

```sh
yarn test:services utils
yarn test:components editor -t "pulldown"
yarn test:database -t "leap day"
```

Use a filename pattern to select a suite and `-t` to match a test name. Add `--watch` to a suite command while iterating.

### Scripts

| Command              | Purpose                                                                  |
| -------------------- | ------------------------------------------------------------------------ |
| `yarn test`          | Run all three projects                                                   |
| `yarn test:watch`    | Watch for changes and rerun affected tests                               |
| `yarn test:coverage` | Print a summary and write `coverage/index.html` and `coverage/lcov.info` |
| `yarn test:ci`       | Run all tests serially in non-interactive CI mode                        |
| `yarn lint`          | Lint the app, services, tests and Jest configuration                     |
| `yarn typecheck`     | Check TypeScript without emitting build files                            |
| `yarn verify`        | Run lint, type checking and the CI test suite in sequence                |

Use the HTML report to find uncovered branches. Coverage includes routes, screens, components, hooks, contexts, services and content formatting. Static catalogues and artwork are checked separately by tests for recipe integrity, translations and exercise illustrations.

## Project Structure

| Location                                                                 | Responsibility                                                                          |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| [app/](app/)                                                             | Expo Router layouts, tab routes, onboarding, profile, settings and recipe detail routes |
| [screens/](screens/)                                                     | Screen composition and feature-level interactions                                       |
| [components/](components/) · [ui/](components/ui/)                       | Feature components, shared controls, sheets and motion                                  |
| [context/](context/) · [hooks/](hooks/)                                  | App state, preferences, content, theme, selected date and log editing                   |
| [services/](services/) · [interfaces/](services/interfaces/)             | Business logic, service contracts, constants and database access                        |
| [models/](models/) · [types/](types/)                                    | SQLite row shapes and shared application types, respectively                            |
| [content/](content/) · [data/](data/)                                    | Language catalogues and the fallback development profile                                |
| [assets/](assets/) · [icons/](icons/) · [illustrations/](illustrations/) | Photos, fonts, app assets, icons and vector artwork                                     |
| [Tests](__tests__/) · [scripts/](scripts/) · [docs/](docs/)              | Tests, developer scripts and README artwork                                             |

### How the app fits together

- **Planning** — [JourneyService](services/JourneyService.ts) turns onboarding choices into a profile. [PlanningService](services/PlanningService.ts) calculates targets, training days, meal choices and portions. [PlanService](services/PlanService.ts) distributes the daily targets across meals.
- **Content** — [ConfigService](services/ConfigService.ts) defines stable IDs, question mappings and catalogue data. Components read them through `useConfig()`. Use `useContent()` for translated copy and `useTranslation()` for configured paths. Keep new keys aligned with [EN_GB](content/en-gb/) across all five in-app locales.
- **Logging** — [useDailyLog](hooks/useDailyLog.ts) loads the selected day. [LogService](services/LogService.ts) reads and writes entries through [DatabaseService](services/DatabaseService.ts). [DatabaseConnection](services/DatabaseConnection.ts) opens SQLite and applies schema upgrades.
- **Imports** — Use relative paths inside a folder such as `components/`. Across folders, import from the public entry point, for example `import { PlanService } from "@/services"`.

## Data and privacy

The app works offline without an account. [The SQLite schema](services/Queries.ts) stores daily entries in `daily_log`, the display name in `local_profile`, plan selections in `onboarding` and settings, saved items and achievements in `preferences`.

Choose **Settings → Privacy & data → Export all my data** to create a JSON copy, even with an empty log. The [export service](services/ExportService.ts) includes the current contents of all four tables and default preferences. The file contains personal information. Keep it out of commits, screenshots and issue reports.

## Builds and updates

[eas.json](eas.json) defines development, preview and production profiles. Development builds include the development client. Preview builds are for internal distribution. Production builds use automatic version increments.

Run `yarn metadata` to regenerate the app icons, launch artwork and four currently supported store listing locales (the app itself supports five) and validate the captured screenshots. See the [release handoff](docs/release.md) for the asset inventory, review instructions and remaining policy checks.

### EAS builds from forks

Local development and `yarn verify` do not require access to AristoByte's Expo account. The checked-in app config is linked to AristoByte's EAS project; do not upload, publish updates or use its credentials from a fork.

For local-only experimentation, remove `expo.extra.eas.projectId` and `expo.updates.url` from your local copy of `app.json` and set `expo.updates.enabled` to `false`. Choose a distinct `expo.ios.bundleIdentifier`, `expo.android.package` and `expo.scheme` to avoid conflict with the official app on devices.

To use EAS with your own account instead:

1. Remove the inherited EAS project ID and updates URL, and set a unique Expo owner (your account or organization), slug if needed, bundle identifier, Android package and scheme.
2. Run `npx eas-cli@latest login` and then `npx eas-cli@latest init`. Confirm that the newly linked project belongs to your account.
3. If you want OTA updates, enable them for your project and run `npx eas-cli@latest update:configure`. Verify that the update URL and project ID point to your own project.
4. Use your own signing credentials, then run `npx eas-cli@latest build --profile preview --platform android` (or `--platform ios`).

Do not open a PR containing your fork-specific app IDs, project IDs or credentials. Read the [EAS Build getting-started guide](https://docs.expo.dev/build/setup/) and [EAS Update guide](https://docs.expo.dev/eas-update/getting-started/) for details.

### Platform commands

| Action                             | iOS                          | Android                         |
| ---------------------------------- | ---------------------------- | ------------------------------- |
| List devices                       | `yarn ios:devices`           | `yarn android:devices`          |
| Open Simulator or wake an emulator | `yarn ios:boot`              | `yarn android:wake`             |
| Choose a development device        | `yarn dev:ios:device`        | `yarn dev:android:device`       |
| Build and run a local release      | `yarn ios:release`           | `yarn android:release`          |
| Create a local package in `dist/`  | `yarn ios:ipa`               | `yarn android:apk`              |
| Install and launch the package     | `yarn ios:install DEVICE_ID` | `yarn android:install [SERIAL]` |
| Request a cloud preview build      | `yarn ios:preview`           | `yarn android:preview`          |
| Publish a preview update           | `yarn publish:ios`           | `yarn publish:android`          |

The [shared scripts](scripts/) read `DEVICE=ios` or `DEVICE=android` from the Yarn shortcuts. For example, `DEVICE=android sh ./scripts/dev.sh --device` selects an Android device. Set `NO_COLOR=1` for plain output.

The IPA workflow uses [EAS local builds](https://docs.expo.dev/build-reference/local-builds/) on macOS and requires Fastlane, EAS access and signing credentials for the preview profile. Register the iPhone for ad hoc distribution before building. Use its identifier from `yarn ios:devices` to install `dist/aristo-fit.ipa` on the paired, unlocked phone. For a direct Xcode build, use `yarn ios:release`.

**Maintainers only** — The [publish script](scripts/publish.sh) sends JavaScript and assets from the current working tree to the EAS `preview` branch for the selected platform. It uses the latest commit message unless you supply one, for example `yarn publish:android "Improve meal search"`. Only compatible builds on a channel linked to that branch receive the update. Native changes require a new build. Neither publish command submits to an app store.

## Contributing

Yarn installs the [Husky pre-commit hook](.husky/pre-commit), which runs `yarn lint`. Add regression tests for changed behaviour and run `yarn verify` before opening a pull request. See the [contribution guide](CONTRIBUTING.md) for pull request guidelines.

## License

Aristo Fit's software is available under the [MIT License](LICENSE). See [third-party notices and asset provenance](THIRD_PARTY_NOTICES.md) for the separate status of fonts, images, illustrations and other external assets.
