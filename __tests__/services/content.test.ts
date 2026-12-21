import type { AppConfig } from "@/types";
import { translations } from "@/content";
import { ProfileService, ConfigService, ContentService } from "@/services";
it.each(Object.entries(translations))(
  "%s resolves every configured question, option and target path",
  (_, content) => {
    const config: AppConfig = ConfigService.defaults;
    for (const page of config.pages) {
      for (const path of [page.title, page.intro])
        expect(ContentService.get(content, path)).not.toBe(path);
    }
    for (const field of [...config.pages.flatMap((page) => page.fields), ...config.targetFields]) {
      for (const path of [field.label, field.unit, ...Object.values(field.labels ?? {})]) {
        if (path) expect(ContentService.get(content, path)).not.toBe(path);
      }
      if (field.labels)
        expect(Object.keys(field.labels)).toEqual(
          field.options.filter((option) => /^[a-z]/i.test(option)),
        );
    }
  },
);

it("preserves custom notes when migrating English choices", () => {
  const profile = ProfileService.upgradeProfile({
    plan: "maintenance",
    sex: "Female",
    choices: { sex: "Female" },
    answers: { "About you": ["Sex · Female", "Keep me"] },
  });
  expect(profile).toMatchObject({
    sex: "female",
    choices: { sex: "female" },
    answers: { "About you": ["Keep me"] },
  });
  expect(ProfileService.upgradeProfile(profile)).toEqual(profile);
});
