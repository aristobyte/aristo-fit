# Aristo Fit

![AristoByte banner with an orange wordmark and logo](docs/og.png)

[![Platform: iOS](https://img.shields.io/badge/platform-iOS-242424?style=for-the-badge&logo=apple)](#local-development)
[![Platform: Android](https://img.shields.io/badge/platform-Android-242424?style=for-the-badge&logo=android)](#android)
[![Expo SDK 54](https://img.shields.io/badge/Expo-SDK_54-242424?style=for-the-badge&logo=expo)](#tech-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](#tech-stack)
[![License: MIT](https://img.shields.io/badge/license-MIT-c2410c?style=for-the-badge)](LICENSE)

Aristo Fit is an offline-first fitness tracker for iOS and Android designed to log calories and body measurements on the device. It uses SQLite as its storage foundation and requires no backend.

## Status

Log meals, water, weight, and exercise on the device. Set a calorie target in Log and browse exercises in Workout, check progress on Dashboard, and reuse past meal entries in Discover.

## Tech Stack

- **Expo SDK 54 and React Native 0.81** for the mobile app
- **Expo Router** for file-based navigation
- **TypeScript** for app and test code
- **Expo SQLite** for on-device persistence
- **Yarn Classic, ESLint, Jest, and Husky** for development

## Local development

The project uses Node 22 via `.nvmrc` and Yarn Classic 1.22.22.

### Quick Start

```sh
git clone https://github.com/aristobyte/aristo-fit.git
cd aristo-fit
nvm use
yarn install --frozen-lockfile
```

### iOS

On macOS, install Xcode, an iPhone Simulator runtime, and CocoaPods. Expo SDK 54 is compatible with Xcode 26.0.1. Run `yarn ios` for the simulator or `yarn ios --device` for a connected iPhone.

### Android

Install JDK 17 and Android Studio with Android SDK Platform 36, Build-Tools 36.0.0, Platform-Tools, and the Android Emulator. The native build also uses NDK `27.1.12297006` and CMake `3.22.1`. Gradle can install them when the SDK licenses have been accepted.

Set `ANDROID_HOME` to your SDK path, usually `$HOME/Library/Android/sdk` on macOS, and add its `platform-tools` and `emulator` directories to `PATH`.

Boot an emulator or connect an Android device with USB debugging enabled. Run `yarn android` to build and install the app, or `yarn android --device` to select a device.

The first build generates the native project for the chosen platform. Use `yarn start` for JavaScript and TypeScript changes after installing the app. Re-run the platform's build command after changing native dependencies or configuration.

## Scripts

| Command          | Purpose                                       |
| ---------------- | --------------------------------------------- |
| `yarn ios`       | Build and run the iOS development app         |
| `yarn android`   | Build and run the Android development app     |
| `yarn start`     | Start Metro for an existing development build |
| `yarn lint`      | Check app and test code with ESLint           |
| `yarn typecheck` | Check TypeScript without emitting build files |
| `yarn test`      | Run the Jest suite                            |

## Project Structure

- [`app/`](app/) contains Expo Router screens and layouts.
- [`screens/`](screens/) contains one folder per route screen or screen rendered in the bottom sheet.
- [`components/`](components/) contains navigation and feature components.
- [`components/ui/`](components/ui/) contains shared UI primitives.
- [`components/Box/`](components/Box/) contains the shared card container.
- [`hooks/`](hooks/) contains custom hooks, and [`context/`](context/) contains React contexts and providers.
- [`models/`](models/) holds SQLite table rows, query results and database helper types.
- [`types/`](types/) holds shared application types for logs, users, plans, recipes, themes and UI state.
- [`services/`](services/) contains the service classes. Their TypeScript interfaces live in [`services/interfaces/`](services/interfaces/).
- [`ConfigService.defaults`](services/ConfigService.ts) defines the questionnaire, meal schedules, recipes and nutrition values. Components read the active configuration through `useConfig()`.
- [`content/`](content/) contains translations, including `EN_GB` recipe names and cooking instructions.
- [`data/`](data/) exports the default profile. Metro uses `profile.local.json` only in development when the file exists.
- [`__tests__/`](__tests__/) contains Jest tests.
- [`assets/`](assets/) contains app icons and splash assets.
- [`docs/`](docs/) contains README artwork.
- [`.github/`](.github/) contains issue and pull request templates.

## Contributing

Yarn installs the Husky hook, which runs `yarn lint` before each commit. See the [contribution guide](CONTRIBUTING.md) for pull request guidelines.

## License

Aristo Fit is available under the [MIT License](LICENSE).
