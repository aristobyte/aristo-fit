import { Platform, Share } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import { ConfigService, Constants, databaseService, ExportService, Queries } from "@/services";

jest.mock("expo-file-system/legacy", () => ({
  cacheDirectory: "file:///cache/",
  writeAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
  StorageAccessFramework: {
    requestDirectoryPermissionsAsync: jest.fn(),
    createFileAsync: jest.fn(),
    writeAsStringAsync: jest.fn(),
  },
}));

const platform = Platform.OS;
afterEach(() => {
  Platform.OS = platform;
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

it("includes every table, complete entries, profile, plan and all saved preferences", async () => {
  const options = {
    ...ConfigService.defaults.preferences,
    locale: "es-es",
    hideWeight: true,
    litres: true,
    favourites: ["meal1"],
    workouts: ["lift"],
    shopping: ["meal2"],
    shoppingPortions: { meal2: 2 },
    details: { age: "26" },
    swaps: { breakfast: "meal1" },
    rating: 4,
    templates: [{ name: "Śniadanie", notes: "Custom" }],
    futureSetting: true,
  };
  const selection = { plan: "strength", choices: { goal: "80" } };
  const session = { sets: 3, reps: 8, kg: 25, estimated: true };
  const read = jest
    .spyOn(databaseService, "readAll")
    .mockResolvedValueOnce([
      {
        id: 1,
        day: "2025-02-01",
        kind: "exercise",
        name: "Lift",
        value: 120,
        session: JSON.stringify(session),
        protein: null,
        carbs: null,
        fibre: null,
        fat: null,
      },
    ])
    .mockResolvedValueOnce([{ id: 1, display_name: "Łukasz" }])
    .mockResolvedValueOnce([{ profile_id: 1, selection: JSON.stringify(selection) }])
    .mockResolvedValueOnce([
      { key: "theme", value: "light" },
      { key: "options", value: JSON.stringify(options) },
      { key: "achievements", value: '["first"]' },
      { key: "future", value: "001" },
    ]);
  const result = JSON.parse(await ExportService.createJSON());
  const tables = Array.from(
    Queries.schema.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)/g),
    (match) => match[1],
  );
  expect(read.mock.calls.map(([name]) => name).sort()).toEqual(tables.sort());
  expect(result).toMatchObject({
    version: 1,
    local_profile: [{ id: 1, display_name: "Łukasz" }],
    daily_log: [{ id: 1, day: "2025-02-01", value: 120, session }],
    onboarding: [{ profile_id: 1, selection }],
    preferences: { options, theme: "light", achievements: ["first"], future: "001" },
  });
});

it("includes defaults on a fresh install and preserves skipped onboarding and legacy values", async () => {
  const read = jest.spyOn(databaseService, "readAll").mockResolvedValue([]);
  expect(JSON.parse(await ExportService.createJSON())).toMatchObject({
    daily_log: [],
    onboarding: [],
    preferences: { theme: Constants.DEFAULT_THEME, options: ConfigService.defaults.preferences },
  });
  read
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ profile_id: 1, selection: null }])
    .mockResolvedValueOnce([
      { key: "options", value: '{"compact":true}' },
      { key: "achievements", value: "legacy" },
    ]);
  expect(JSON.parse(await ExportService.createJSON())).toMatchObject({
    onboarding: [{ profile_id: 1, selection: null }],
    preferences: {
      options: { compact: true, locale: Constants.DEFAULT_LOCALE },
      achievements: "legacy",
    },
  });
});

it("shares an iOS file even without logs and removes the temporary file on failure", async () => {
  Platform.OS = "ios";
  jest.spyOn(databaseService, "readAll").mockResolvedValue([]);
  const share = jest.spyOn(Share, "share").mockRejectedValue(new Error("share failed"));
  await expect(ExportService.exportData("Export")).rejects.toThrow("share failed");
  const url = share.mock.calls[0][0].url;
  expect(url).toMatch(/^file:\/\/\/cache\/aristo-fit-\d+\.json$/);
  expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(url, expect.stringContaining('"locale"'));
  expect(FileSystem.deleteAsync).toHaveBeenCalledWith(url, { idempotent: true });
});

it("writes JSON only to the selected Android directory and respects cancellation", async () => {
  Platform.OS = "android";
  jest.spyOn(databaseService, "readAll").mockResolvedValue([]);
  const storage = FileSystem.StorageAccessFramework;
  jest
    .mocked(storage.requestDirectoryPermissionsAsync)
    .mockResolvedValueOnce({ granted: false })
    .mockResolvedValueOnce({ granted: true, directoryUri: "content://folder" });
  jest.mocked(storage.createFileAsync).mockResolvedValue("content://file");
  await ExportService.exportData("Export");
  expect(storage.createFileAsync).not.toHaveBeenCalled();
  await ExportService.exportData("Export");
  expect(storage.createFileAsync).toHaveBeenCalledWith(
    "content://folder",
    expect.any(String),
    "application/json",
  );
  expect(storage.writeAsStringAsync).toHaveBeenCalledWith(
    "content://file",
    expect.stringContaining('"preferences"'),
  );
});

it("never shares a partial export if a table cannot be read", async () => {
  jest
    .spyOn(databaseService, "readAll")
    .mockResolvedValue([])
    .mockRejectedValueOnce(new Error("read failed"));
  await expect(ExportService.exportData("Export")).rejects.toThrow("read failed");
  expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
  expect(FileSystem.StorageAccessFramework.createFileAsync).not.toHaveBeenCalled();
});

it("shares the exact JSON file on iOS, then cleans up when the user dismisses the sheet", async () => {
  Platform.OS = "ios";
  const json = JSON.stringify({ preferences: { locale: "pl-pl" } });
  jest.spyOn(ExportService, "createJSON").mockResolvedValue(json);
  const share = jest.spyOn(Share, "share").mockImplementation(async ({ url }) => {
    expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(url, json);
    expect(FileSystem.deleteAsync).not.toHaveBeenCalled();
    return { action: Share.dismissedAction };
  });
  await ExportService.exportData("Export");
  expect(FileSystem.deleteAsync).toHaveBeenCalledWith(share.mock.calls[0][0].url, { idempotent: true });
});
