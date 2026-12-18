import { Constants } from "./Constants";
import type { SelectionRow } from "@/models";
import type { Profile } from "@/types";
import { Queries } from "./Queries";
import { databaseService } from "./DatabaseService";
import { EN_GB } from "@/content";
import { ContentService } from "./ContentService";
import { ConfigService } from "./ConfigService";
import type { IProfileService } from "./interfaces";

export const ProfileService = class ProfileService {
  static async readProfileName() {
    const profile = await databaseService.readById("local_profile", Constants.LOCAL_PROFILE_ID);
    return profile?.display_name ?? "";
  }

  static async saveProfileName(name: string) {
    await databaseService.execute(Queries.profile.saveName, name);
  }

  // No row means first launch. A null selection records an explicit skip.
  static async readSelection(): Promise<Profile | null | undefined> {
    const row = await databaseService.queryOne<SelectionRow>(Queries.profile.readSelection);
    if (!row) return;
    return row.selection === null ? null : ProfileService.upgradeProfile(JSON.parse(row.selection));
  }

  static async saveSelection(selection: Profile | null) {
    await databaseService.execute(
      Queries.profile.saveSelection,
      selection === null ? null : JSON.stringify(selection),
    );
  }

  // Older installations stored the displayed English options and redundant answer summaries.
  static upgradeProfile(profile: Profile): Profile {
    const choices = { ...profile.choices };
    const answers = { ...profile.answers };
    let sex = profile.sex;
    for (const page of ConfigService.defaults.pages) {
      const title = ContentService.get(EN_GB, page.title);

      for (const field of page.fields) {
        const current = choices[field.key] ?? (field.key === "sex" ? profile.sex : undefined);
        if (!current) continue;
        if (choices[field.key] && answers[title]) {
          const summary = EN_GB.onboarding.answer(
            ContentService.get(EN_GB, field.label),
            ContentService.option(EN_GB, field, current),
          );
          answers[title] = answers[title].filter((line) => line !== summary);
          if (!answers[title].length) delete answers[title];
        }
        const labels = field.labels;
        if (!labels) continue;
        const match = Object.keys(labels).find(
          (id) => ContentService.get(EN_GB, labels[id]) === current,
        );
        if (match && choices[field.key]) choices[field.key] = match;
        if (match && field.key === "sex") sex = match;
      }
    }
    const defaultGuidance = JSON.stringify(profile.guidance) === JSON.stringify(EN_GB.guidance);
    return {
      ...profile,
      choices,
      answers,
      sex: choices.sex ?? sex,
      defaultGuidance: defaultGuidance || profile.defaultGuidance,
      guidance: defaultGuidance ? undefined : profile.guidance,
    };
  }
} satisfies IProfileService;
