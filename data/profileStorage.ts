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
