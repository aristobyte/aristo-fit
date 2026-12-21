import { DatabaseService } from "@/services";

jest.mock("expo-sqlite", () => ({ openDatabaseAsync: jest.fn() }));

function setup() {
  const connection = {
    getAllAsync: jest.fn(),
    getFirstAsync: jest.fn(),
    runAsync: jest.fn(),
  };
  return { connection, service: new DatabaseService(async () => connection) };
}

test("reads the exact ID and returns null for a missing record", async () => {
  const { connection, service } = setup();
  const profile = { id: 1, display_name: "Alex" };
  connection.getFirstAsync.mockResolvedValueOnce(profile).mockResolvedValueOnce(null);

  await expect(service.readById("local_profile", 1)).resolves.toEqual(profile);
  await expect(service.readById("daily_log", 7, { day: "2026-12-14" })).resolves.toBeNull();

  expect(connection.getFirstAsync).toHaveBeenNthCalledWith(
    1,
    'SELECT * FROM "local_profile" WHERE id = ?',
    1,
  );
  expect(connection.getFirstAsync).toHaveBeenNthCalledWith(
    2,
    'SELECT * FROM "daily_log" WHERE id = ? AND "day" IS ?',
    7,
    "2026-12-14",
  );
});

test("inserts bound values and scopes edits and deletes to the exact record", async () => {
  const { connection, service } = setup();
  connection.runAsync.mockResolvedValue({ changes: 1, lastInsertRowId: 7 });

  await service.create("daily_log", {
    day: "2026-12-14",
    kind: "lunch",
    name: "Kid's lunch",
    value: 400,
  });
  await service.updateById("daily_log", 7, { value: 450 }, { day: "2026-12-14" });
  await service.deleteById("daily_log", 7, { day: "2026-12-14" });

  expect(connection.runAsync).toHaveBeenNthCalledWith(
    1,
    'INSERT INTO "daily_log" ("day", "kind", "name", "value") VALUES (?, ?, ?, ?)',
    "2026-12-14",
    "lunch",
    "Kid's lunch",
    400,
  );
  expect(connection.runAsync).toHaveBeenNthCalledWith(
    2,
    'UPDATE "daily_log" SET "value" = ? WHERE id = ? AND "day" IS ?',
    450,
    7,
    "2026-12-14",
  );
  expect(connection.runAsync).toHaveBeenNthCalledWith(
    3,
    'DELETE FROM "daily_log" WHERE id = ? AND "day" IS ?',
    7,
    "2026-12-14",
  );
});

test("reads onboarding and preference rows without assuming a numeric id", async () => {
  const { connection, service } = setup();
  const onboarding = [{ profile_id: 1, selection: null }];
  const preferences = [{ key: "theme", value: "light" }];
  connection.getAllAsync.mockResolvedValueOnce(onboarding).mockResolvedValueOnce(preferences);

  const [journey] = await service.readAll("onboarding");
  const [theme] = await service.readAll("preferences");

  expect(journey.profile_id).toBe(1);
  expect(journey.selection).toBeNull();
  expect(theme.key).toBe("theme");
  expect(theme.value).toBe("light");
  expect(connection.getAllAsync).toHaveBeenNthCalledWith(1, 'SELECT * FROM "onboarding"');
  expect(connection.getAllAsync).toHaveBeenNthCalledWith(2, 'SELECT * FROM "preferences"');
});

test("empty updates fail before opening a database", async () => {
  const { connection, service } = setup();
  await expect(service.updateById("daily_log", 1, {})).rejects.toThrow("Provide at least one field");
  expect(connection.runAsync).not.toHaveBeenCalled();
});
