import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
import {
  DatabaseConnection,
  databaseService,
  ExportService,
  LogService,
  ProfileService,
  Queries,
  ThemeService,
} from "@/services";

jest.mock("expo-sqlite", () => ({ openDatabaseAsync: jest.fn() }));

const sqlite = new DatabaseSync(":memory:");
const connection = {
  async execAsync(sql: string) {
    sqlite.exec(sql);
  },
  async getAllAsync(sql: string, ...args: SQLInputValue[]) {
    return sqlite.prepare(sql).all(...args);
  },
  async getFirstAsync(sql: string, ...args: SQLInputValue[]) {
    return sqlite.prepare(sql).get(...args) ?? null;
  },
  async runAsync(sql: string, ...args: SQLInputValue[]) {
    const { changes, lastInsertRowid } = sqlite.prepare(sql).run(...args);
    return { changes: Number(changes), lastInsertRowId: Number(lastInsertRowid) };
  },
};
const day = "2028-02-29";
const meal = { kind: "lunch", name: "Chef's salad", value: 400, protein: 26.5 } as const;

beforeAll(async () => {
  sqlite.exec(
    "CREATE TABLE daily_log (id INTEGER PRIMARY KEY, day TEXT NOT NULL, kind TEXT NOT NULL, name TEXT, value REAL NOT NULL); INSERT INTO daily_log VALUES (1,'2020-01-01','lunch','Soup',300)",
  );
  jest.mocked(openDatabaseAsync).mockResolvedValue(connection as unknown as SQLiteDatabase);
  await DatabaseConnection.getDatabase();
});
beforeEach(() => sqlite.exec("BEGIN"));
afterEach(() => sqlite.exec("ROLLBACK"));
afterAll(() => sqlite.close());

it("migrates calorie-only rows without inventing nutrient values and reuses the connection", async () => {
  await Promise.all([DatabaseConnection.getDatabase(), DatabaseConnection.getDatabase()]);
  expect(openDatabaseAsync).toHaveBeenCalledTimes(1);
  expect(await LogService.readLog("2020-01-01")).toEqual([
    {
      id: 1,
      kind: "lunch",
      name: "Soup",
      value: 300,
      protein: null,
      carbs: null,
      fibre: null,
      fat: null,
      session: null,
    },
  ]);
});

it("carries only the last prior budget over leap day until an explicit target replaces it", async () => {
  for (const [date, value] of [
    ["2028-01-01", 1800],
    ["2028-02-28", 2000],
    ["2028-03-01", 2500],
  ] as const)
    await LogService.saveLog(date, { kind: "budget", name: null, value });
  await LogService.saveLog("2028-02-28", { kind: "water", name: null, value: 300 });
  expect(await LogService.readLog(day)).toMatchObject([{ kind: "budget", value: 2000 }]);
  const first = await LogService.saveLog(day, { kind: "budget", name: null, value: 2200 });
  const edited = await LogService.saveLog(day, { kind: "budget", name: null, value: 2100 });
  expect(edited.id).toBe(first.id);
  expect(await LogService.readLog(day)).toMatchObject([edited]);
  expect(await LogService.readLog("2028-03-01")).toMatchObject([{ value: 2500 }]);
});

it("scopes updates and deletion to the selected day and keeps duplicate meals independent", async () => {
  const one = await LogService.saveLog(day, meal);
  const two = await LogService.saveLog(day, meal);
  expect(two.id).toBeGreaterThan(one.id);
  await expect(LogService.saveLog("2028-03-01", meal, one.id)).rejects.toThrow("no longer exists");
  await LogService.removeLog("2028-03-01", one.id);
  expect(await LogService.readLog(day)).toHaveLength(2);
  await LogService.saveLog(day, { ...meal, protein: null }, two.id);
  await LogService.removeLog(day, one.id);
  expect(await LogService.readLog(day)).toMatchObject([{ ...two, protein: null }]);
});

it("limits recent foods to 20 unique combinations, excluding exercises and metrics", async () => {
  for (let i = 0; i < 24; i++) await LogService.saveLog(day, { ...meal, name: "Meal " + i });
  await LogService.saveLog(day, { ...meal, name: "Meal 8" });
  await LogService.saveLog(day, { kind: "weight", name: null, value: 75 });
  await LogService.saveLog(day, { kind: "exercise", name: "Row", value: 40 });
  const foods = await LogService.readRecentFoods();
  expect(foods).toHaveLength(20);
  expect(new Set(foods.map((f) => f.name)).size).toBe(20);
  expect(foods.slice(0, 2)).toMatchObject([{ name: "Meal 8" }, { name: "Meal 23" }]);
  expect(foods.every((f) => f.kind === "lunch")).toBe(true);
});

it("distinguishes first launch, skipping and completing onboarding", async () => {
  expect(await ProfileService.readSelection()).toBeUndefined();
  await ProfileService.saveSelection(null);
  expect(await ProfileService.readSelection()).toBeNull();
  const profile = { plan: "maintenance", choices: { sessions: "4" }, answers: {} } as const;
  await ProfileService.saveSelection(profile);
  expect(await ProfileService.readSelection()).toMatchObject(profile);
  expect(await databaseService.readAll("onboarding")).toHaveLength(1);
});

it("exports the actual stored profile, settings, badges and parsed exercise session", async () => {
  expect(await ProfileService.readProfileName()).toBe("");
  await ProfileService.saveProfileName("Alex");
  await ProfileService.saveProfileName("Róża");
  await ThemeService.saveTheme("light");
  await databaseService.execute(
    Queries.options.save,
    JSON.stringify({ locale: "de-de", shopping: ["meal1"] }),
  );
  await databaseService.execute(Queries.achievements.save, '["water0"]');
  await LogService.saveLog(day, {
    kind: "exercise",
    name: "Squat",
    value: 40,
    session: '{"load":"60"}',
  });
  const data = JSON.parse(await ExportService.createJSON());
  expect(data.local_profile).toMatchObject([{ display_name: "Róża" }]);
  expect(data.preferences).toMatchObject({
    options: { locale: "de-de", shopping: ["meal1"] },
    theme: "light",
    achievements: ["water0"],
  });
  expect(data.daily_log).toContainEqual(expect.objectContaining({ day, session: { load: "60" } }));
});

it("persists separate coffee servings and excludes them from recent meals", async () => {
  const previousFoods = await LogService.readRecentFoods();
  const black = { kind: "coffee", name: "coffee", value: 2, session: JSON.stringify({ ml: 200, milkPercent: 0 }) } as const;
  const milk = { kind: "coffee", name: "coffee", value: 78, session: JSON.stringify({ ml: 250, milkPercent: 50 }) } as const;
  const first = await LogService.saveLog(day, black);
  const second = await LogService.saveLog(day, milk);
  expect(second.id).not.toBe(first.id);
  expect(await LogService.readLog(day)).toMatchObject([first, second]);
  expect(await LogService.readRecentFoods()).toEqual(previousFoods);
  await LogService.removeLog(day, first.id);
  expect(await LogService.readLog(day)).toMatchObject([second]);
});
