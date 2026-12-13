import { getDatabase } from "./localDatabase";

export async function readProfileName() {
  const db = await getDatabase();
  const profile = await db.getFirstAsync<{ display_name: string }>(
    "SELECT display_name FROM local_profile WHERE id = 1",
  );
  return profile?.display_name ?? "";
}

export async function saveProfileName(name: string) {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO local_profile (id, display_name) VALUES (1, ?)
     ON CONFLICT(id) DO UPDATE SET display_name = excluded.display_name`,
    name,
  );
}
