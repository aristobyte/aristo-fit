# Aristo Fit

An iPhone fitness tracker built with Expo, React Native, and TypeScript. Routes live in `src/app`, and `expo-sqlite` is available for on-device storage as tracking features are added. The app requires no backend.

## Local development

Use Node.js 20.19.4 or newer, Xcode with an iPhone Simulator runtime, and CocoaPods. The project uses Expo SDK 54 for compatibility with Xcode 26.0.1.

```sh
nvm use
npm ci
npm run ios
```

The first run generates the iOS project and builds the development app locally. Once the app is installed, use `npm start` for JavaScript and TypeScript changes. Run `npm run ios` again after changing native dependencies or configuration. To build for a connected iPhone, run `npm run ios -- --device`.

```sh
npm run lint
npm run typecheck
```
