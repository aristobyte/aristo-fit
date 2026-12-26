# Aristo Fit · Release handoff

The store files are drafts for human review. Nothing in `yarn metadata` signs, uploads, publishes or changes an account.

Current source: **1.1.0**. [v1.1.0 release notes](releases/v1.1.0.md) describe the source; [v1.0.0 release notes](releases/v1.0.0.md) and their published artifacts remain historical. Check [GitHub Releases](https://github.com/aristobyte/aristo-fit/releases) for published versions.

| iPhone · 6.9″ | Android · light | Android · Polish |
| :---: | :---: | :---: |
| ![Daily nutrition](../fastlane/ios/screenshots/en-GB/01-dashboard.png) | ![Exercise steps](../fastlane/metadata/android/en-GB/images/phoneScreenshots/03-exercise.png) | ![Recipe library](../fastlane/metadata/android/pl-PL/images/phoneScreenshots/01-discover.png) |

## Where to make changes

- Update [store copy](../scripts/store/listings.json) for Polish, British English, German and Spanish. Polish is the app’s initial language. English is the proposed base store listing for the full screenshot set. Choose the default in each console before initial creation.
- Run `yarn metadata` from the repository root. This regenerates the listing files, icon variants, splash mark and Play artwork. It checks lengths, versions, image dimensions, adaptive mask clearance, RGB formats and screenshot counts. It preserves screenshots. Review the diff before distribution.
- [Apple metadata](../fastlane/ios/metadata) and [iPhone screenshots](../fastlane/ios/screenshots) use separate paths for [fastlane deliver](https://docs.fastlane.tools/actions/deliver/). Set the metadata and screenshot paths explicitly. [Google Play files](../fastlane/metadata/android) follow [fastlane supply](https://docs.fastlane.tools/actions/supply/). These folders can also be used manually. Choose the correct app and track before any upload.
- Rebuild after changing native assets. With existing generated projects, run `yarn expo prebuild --no-install` before rebuilding. Run the iOS pod preflight and install pods if dependencies changed. A Metro refresh or an OTA update cannot replace launcher icons.
- Use `yarn verify`, then smoke-test signed builds on physical devices. Preview builds use internal distribution. Store builds use the production profile in [eas.json](../eas.json). Keep production signing keys and review contact details outside Git. Check EAS remote build numbers before submission.
- The standalone APK made by `yarn android:apk` is a local test build. Google Play needs a signed production Android App Bundle. The simulator build is for layout testing. Use an App Store distribution build for TestFlight and review.
- Build each new release from its intended commit. Record package version and actual platform build numbers, verify the artifacts on supported devices, and generate SHA-256 checksums from those exact files. If using install QR codes, verify that each code resolves to the intended platform and preview destination, then check the installed app version and native build number. Do not reuse a previous release's binaries or checksums. A stable QR destination can be intentionally shared across releases (as with iOS for v1.0.0 and v1.1.0); confirm its actual availability and version before publishing. The versioned QR images are maintained under [`docs/builds/v1.0.0`](builds/v1.0.0/) and [`docs/builds/v1.1.0`](builds/v1.1.0/).

## Product record

| Field | Value or action |
| --- | --- |
| App, identifier and current source version | Aristo Fit · `com.aristobyte.aristofit` · 1.1.0 (original beta: 1.0.0) |
| Native build identifiers | Local iOS build number `2` and Android version code `2`; EAS uses remote build numbering. Verify the actual next remote numbers before building or distributing. |
| Proposed internal SKU | `aristo-fit-ios` · confirm availability before creating the record |
| Publisher and copyright | 2026 AristoByte, consistent with the [repository licence](../LICENSE) and [company site](https://aristobyte.com/). Verify the registered legal seller and trader details in both accounts. |
| Support | [Contact AristoByte](https://aristobyte.com/contact) · info@aristobyte.com · public WhatsApp +48 451 652 749. Confirm the named reviewer contact and a monitored voice number separately. |
| Website | [AristoByte](https://aristobyte.com/). Replace with a dedicated product page when one exists. |
| Policies | [Company privacy policy](https://aristobyte.com/compliance/privacy-policy) · [terms](https://aristobyte.com/compliance/terms-and-conditions) · [data requests](https://aristobyte.com/compliance/dsar). Check coverage before submission. |
| Category | Health & Fitness on both stores. Proposed Apple secondary category Food & Drink. Suggested Play tags include fitness, nutrition and exercise where available. |
| Access | No app account, password, wearable or subscription required. Review steps are in [review notes](../fastlane/ios/metadata/review_information/notes.txt). |
| Destinations | Custom scheme `aristofit`. Smoke-test `aristofit://dashboard`, `aristofit://discover` and `aristofit://workout` after onboarding. No verified HTTPS app links or public store IDs have been assumed. |
| Runtime | Expo SDK 54 with EAS Update. Review channel mappings and runtime compatibility before updates involving native changes. Keep preview updates separate from production. |
| Devices | Portrait phone UI. iOS targets iPhone. The Android release APK supports API 24 and later. Check final target API, device catalogue, native library page-size support and Play download size on the production bundle. |

## Creative inventory

| Surface | Files |
| --- | --- |
| Native app | [Brand resources](../assets/brand) from the supplied transparent mark. Default, light and greyscale tinted iOS variants at 1024², legacy Android icon, 1080² adaptive foreground and monochrome masks, light and dark launch backgrounds. |
| App Store | Seven 1320 × 2868 RGB iPhone captures, in English. They use a temporary simulator and a fictional diary. |
| Play | [512² icon](../fastlane/metadata/android/en-GB/images/icon.png) and [1024 × 500 graphic](../fastlane/metadata/android/en-GB/images/featureGraphic.jpg) from the existing artwork. Five English light and six Polish dark 1080 × 1920 screenshots from a clean Android release installation. |
| Localisation | The app supports five languages; four store text sets (Polish, English, German, Spanish) include titles, descriptions, keywords or short descriptions, promotional copy and release notes. Use the base screenshots where a language has no dedicated capture. Check fallback in each console. |
| Optional media | No preview videos, tablet-specific marketing, watches, TV, widgets, custom product pages, promotional events, paid campaigns or pre-order dates are configured. Add only where the product and current launch plan support them. |

**Suggested screenshot accessibility descriptions** in upload order

| Position | iPhone | Android |
| --- | --- | --- |
| 1 | Dashboard with calendar and six daily nutrition indicators | Searchable recipe grid with meal filters |
| 2 | Recipes with photos, cooking times and energy | Scrambled eggs with toast, serving size and nutrients |
| 3 | Ingredients and nutrient totals for a selected breakfast | Illustrated squat with steps and log action |
| 4 | Scheduled exercises, sets and repetitions | Meal and exercise template creation |
| 5 | Monthly training calendar and selected session | Calendar and daily energy, nutrients and water |
| 6 | Remaining energy, weight and water in the diary | Polish profile with saved meals and exercises |
| 7 | Profile with saved recipes, workouts and plan | — |

## Privacy and release decisions

The public policy is a general AristoByte policy. Its existence does not establish that it covers this product. Before submission, confirm the following against the signed binaries and actual business practices.

- [ ] **Data handling.** Review the [application data inventory](release-data.md) with the policy owner. Cover purpose, retention, deletion, user-selected exports, optional email, system backups, updates, third parties and data requests. Supply a product-specific public URL if needed, then update both the app and listing generator.
- [ ] **Store answers.** Complete [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/), [Google Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) and the [Health apps declaration](https://support.google.com/googleplay/android-developer/answer/14738291). Review activity/fitness and nutrition/weight management. Confirm the [Google health policy](https://support.google.com/googleplay/android-developer/answer/16679511) and health disclaimer with the owner. Do not select a blanket no-collection answer from the offline architecture alone.
- [ ] **Audience.** Complete Apple age ratings, Play IARC, target audience, children's policies and regional content questionnaires. Check safeguards for younger users. Approve the actual audience and health claims before release.
- [ ] **Business.** Confirm availability countries, pricing, tax category, release timing, phased rollout, account ownership, EU trader disclosures, support capacity, territories, content rights and export compliance. Review the existing encryption declaration. Decide whether the default Apple licence is appropriate. The website terms link does not set a custom EULA.
- [ ] **Review access.** Verify reviewer name, phone, email and test instructions. No demo credentials are necessary for the current app. Confirm no ads, attribution SDK, paid gates or remote sign-in were added. Review accessibility labels and claims on real devices before selecting store accessibility features.
- [ ] **Distribution.** Confirm Apple signing and provisioning, Play App Signing, version uniqueness, country-specific prerequisites, testing requirements, screenshots, release notes, review attachments and support links. Confirm crash reporting, staged rollout monitoring and rollback ownership. Leave the first-release notes field empty where the console only accepts it for subsequent versions.
- [ ] **Regression checks.** Test fresh install, upgrade keeping logs, skip and finish onboarding, no network, all five language switches, coffee servings and deletion, bar exercise logging, dashboard empty days, permission denial, keyboard dismissal, rapid taps following log-sheet dismissal, small screens, large text, screen readers, Reduce Motion, dark/light modes, Android gesture and three-button navigation, back navigation, iOS home indicator, export cancellation and restoring the app from the background. See the [accessibility guide](../ACCESSIBILITY.md).

See [Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/), [Google Play preview asset guidance](https://support.google.com/googleplay/android-developer/answer/9866151) and [Android adaptive icon masks](https://developer.android.com/develop/ui/views/launch/icon_design_adaptive).
