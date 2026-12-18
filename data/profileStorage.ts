import type { Profile } from "./plan";
import { databaseService } from "@/services";

export async function readProfileName() {
  const profile = await databaseService.readById("local_profile", 1);
  return profile?.display_name ?? "";
}

export async function saveProfileName(name: string) {
  await databaseService.execute(
    `INSERT INTO local_profile (id, display_name) VALUES (1, ?)
     ON CONFLICT(id) DO UPDATE SET display_name = excluded.display_name`,
    name,
  );
}

// No row means first launch. A null selection records an explicit skip.
export async function readSelection(): Promise<Profile | null | undefined> {
  const row = await databaseService.queryOne<{ selection: string | null }>(
    "SELECT selection FROM onboarding WHERE profile_id = 1",
  );
  if (!row) return undefined;
  return row.selection === null ? null : JSON.parse(row.selection);
}

export async function saveSelection(selection: Profile | null) {
  await databaseService.execute(
    `INSERT INTO onboarding (profile_id, selection) VALUES (1, ?)
     ON CONFLICT(profile_id) DO UPDATE SET selection = excluded.selection`,
    selection === null ? null : JSON.stringify(selection),
  );
}
