# Aristo Fit · Data inventory for release review

This is an engineering inventory for the policy owner. It does not certify store answers or act as a published privacy notice.

| Feature | Data and destination | Review before release |
| --- | --- | --- |
| Profile and plan | Local SQLite tables hold optional display name, answers, measurements, goals, dietary choices and plan. | Treat health and fitness information as sensitive. Confirm purpose and age safeguards. |
| Daily log | Food names, nutrition, exercise sessions, dates, weight, energy and water are stored locally. Coffee entries also retain the serving volume, milk percentage and estimated calories. | Verify retention and removal in the production build. |
| Preferences | Language, theme, units, saved meals, shopping list, saved workouts, ratings and badge progress live on the device. | An in-app rating is separate from a public store review. |
| Export | The user requests a JSON copy. Android uses a system-selected directory. iOS creates a cache file for sharing and removes it afterwards. | Warn users that a copy may contain sensitive details. Copies can persist in other apps and cloud folders. Export does not provide automatic restore. |
| Support | The mail composer opens only on user action. The user decides whether to send. Browser links open company sites with their own policies. | Confirm email retention, contact data processing and site cookie disclosures. |
| Updates | Expo Updates can contact EAS for compatible updates. Installation and update requests can expose network, device and build information to service providers. | Inspect release traffic, SDK versions, telemetry and vendor retention. Classify data under each store’s actual definitions. |
| Backups | Android requests no automatic app backup. Device transfer behaviour can vary. iOS backups may include the local database. | Verify restore, deletion and encryption expectations on supported OS versions. |
| Deletion | Individual log entries can be removed. Removing the app can remove local storage. Shared copies, backups and sent emails have independent lifecycles. | Confirm whether an in-app reset, deletion contact or further controls are needed. There is no app account to terminate. |

The tested APK requested Internet and network state access plus its own signature permission. It did not request broad storage, overlay, vibration, location, camera or health permissions. Recheck the merged manifest of the final production bundle. The iOS generated manifest includes required-reason entries for defaults, file timestamps, disk space and boot time. Review native dependency manifests in the signed archive. The current app does not directly integrate HealthKit, Health Connect or an advertising SDK.

Public contacts are [AristoByte support](https://aristobyte.com/contact) and [data requests](https://aristobyte.com/compliance/dsar). Confirm that the company policy describes Aristo Fit before making a store declaration.
