# Accessibility

Aristo Fit aims to make fitness tracking usable across the supported mobile platforms. This page describes implemented support and items that still require device verification; it is not a statement of formal accessibility compliance.

## Current support

- **Reduced motion.** The app's motion provider reads the device's Reduce Motion setting and listens for changes. Shared press, tab, list, reveal and progress animations use that setting. If the setting cannot be read, the shared provider defaults to reduced motion. The log sheet also uses a separate 250 ms timing configuration.
- **Semantics and controls.** Shared buttons expose an accessibility role and selected, disabled or busy state; interactive disclosures provide expanded state where implemented; headings and key form controls use native accessibility roles and labels.
- **Themes and language.** Light and dark themes and five in-app languages are available. The project uses native text rendering and system font weights rather than bundled system fonts.
- **Data stays usable offline.** The diary does not require an account or service connection for core logging. User-initiated exports are available through Settings.

## Verification before a release

Automated component and service tests check selected accessible interaction paths, but they do not establish full native screen-reader or platform coverage. Before publishing, verify:

- VoiceOver on iOS and TalkBack on Android: focus order, labels, selected and disabled states, dialogs, sheets and form errors.
- Large text and small screens; keyboard visibility, contrast in both themes and control hit areas.
- Device Reduce Motion on/off; press, progress, tab and list behavior; rapid interactions following sheet dismissal.
- All five app languages and representative long strings; coffee logging, editing and deletion; meal and workout entries and JSON export.

Report issues using the [bug template](https://github.com/aristobyte/aristo-fit/issues/new/choose). Include the app version, platform, device, assistive technology or setting and steps to reproduce. Remove personal fitness data from examples and screenshots.
