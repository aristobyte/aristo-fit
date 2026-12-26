# Third-party notices and asset provenance

The root [MIT license](LICENSE) applies to Aristo Fit's software under AristoByte's copyright. Third-party components and other assets may be subject to their own terms. Inclusion in this repository is not proof that AristoByte owns or can sublicense every asset. Retain the notices for dependencies and externally sourced content.

## Asset inventory and review status

| Location / category | Status |
| --- | --- |
| `assets/fonts/` (formerly SF Pro Display regular, semibold and thin) | The unused Apple font binaries were removed from the current source. Aristo Fit uses the platform's system text rendering and font weights. iOS supplies its own system font and Android supplies its own default sans-serif. See [Apple's font guidance](https://developer.apple.com/documentation/technologyoverviews/managing-the-fonts-for-your-app). |
| `assets/images/meals/` (recipe photographs) | Source, creator and redistribution rights have not been documented in the repository. Review and record the provenance and applicable license for each image, or replace it with a clearly licensed alternative. |
| `illustrations/`, `icons/` and `assets/svg/` | The repository contains exercise illustrations, vector artwork and icons. Confirm which are original and which are derived from external sources; retain the required attribution and license for external artwork. |
| `assets/brand/`, `assets/images/` (other artwork), `docs/` and `fastlane/` marketing artwork | Record the origin and license for reusable assets; keep brand and trademark permissions distinct from software licensing. Review screenshots for third-party content. |
| `content/` (recipe and fitness catalogue text or data) | Confirm authorship, source and reuse rights for any externally sourced material, including translated or adapted text. |
| Dependencies in `package.json` and `yarn.lock` | Each upstream dependency has its own license. Review licenses and include notices required for distributed application binaries. This document does not certify third-party dependency compliance. |

For any new external asset, record its repository path, creator, source URL or other source record, license, attribution requirements and any limits before adding it. Do not copy fonts out of an operating system or redistribute proprietary assets unless their license explicitly permits it.

## Releases and history

Removing a file from the current branch does not remove it from earlier commits or release packages. Previously published binaries and historical Git objects have not been changed or audited by this update. Before publishing another build, verify the asset inventory and the contents of the new archive. Historical cleanup or replacing an existing release requires a separate coordinated decision.
