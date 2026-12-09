# Aristo Fit

![AristoByte banner with an orange wordmark and logo](docs/banner.png)

[![Platform: iOS](https://img.shields.io/badge/platform-iOS-242424?style=for-the-badge&logo=apple)](#local-development)
[![Expo SDK 54](https://img.shields.io/badge/Expo-SDK_54-242424?style=for-the-badge&logo=expo)](#tech-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](#tech-stack)
[![License: MIT](https://img.shields.io/badge/license-MIT-c2410c?style=for-the-badge)](LICENSE)

Aristo Fit is an offline-first iPhone fitness tracker designed to log calories and body measurements on the device. It uses SQLite as its storage foundation and requires no backend.

## Status

The iOS starter runs in the iPhone Simulator. Calorie and body measurement logging are planned.

## Tech Stack

- **Expo SDK 54 and React Native 0.81** for the iOS app
- **Expo Router** for file-based navigation
- **TypeScript** for app and test code
- **Expo SQLite** for on-device persistence
- **Yarn Classic, ESLint, Jest, and Husky** for development

## Local development

Use macOS with Xcode, an iPhone Simulator runtime, and CocoaPods. The project uses Node 22 via `.nvmrc` and Yarn Classic 1.22.22. Expo SDK 54 is compatible with Xcode 26.0.1.

### Quick Start

```sh
git clone https://github.com/aristobyte/aristo-fit.git
cd aristo-fit
nvm use
yarn install --frozen-lockfile
yarn ios
```

The first run generates the native iOS project and launches the development build in the simulator. Use `yarn start` for JavaScript and TypeScript changes. Rebuild with `yarn ios` after changing native dependencies or configuration, or use `yarn ios --device` for a connected iPhone.

## Scripts

| Command | Purpose |
| --- | --- |
| `yarn ios` | Build and run the iOS development app |
| `yarn start` | Start Metro for an existing development build |
| `yarn lint` | Check app and test code with ESLint |
| `yarn typecheck` | Check TypeScript without emitting build files |
| `yarn test` | Run the Jest suite |

## Project Structure

- [`src/app/`](src/app/) contains Expo Router screens and layouts.
- [`src/__tests__/`](src/__tests__/) contains Jest tests.
- [`assets/`](assets/) contains app icons and splash assets.
- [`docs/`](docs/) contains README artwork.
- [`.github/`](.github/) contains issue and pull request templates.

## Contributing

Yarn installs the Husky hook, which runs `yarn lint` before each commit. See the [contribution guide](CONTRIBUTING.md) for pull request guidelines.

## License

Aristo Fit is available under the [MIT License](LICENSE).
