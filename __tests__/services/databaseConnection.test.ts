import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
import { DatabaseConnection, Queries, ConfigService } from "@/services";

jest.mock("expo-sqlite", () => ({ openDatabaseAsync: jest.fn() }));

test("an unsuccessful open is retryable, concurrent callers share the retry, and current columns are retained", async () => {
  const execAsync = jest.fn().mockResolvedValue(undefined);
  const getAllAsync = jest
    .fn()
    .mockResolvedValue(["session", ...ConfigService.defaults.nutrientKeys].map((name) => ({ name })));
  const db = { execAsync, getAllAsync } as unknown as SQLiteDatabase;
  const open = jest
    .mocked(openDatabaseAsync)
    .mockRejectedValueOnce(new Error("storage busy"))
    .mockResolvedValueOnce(db);
  await expect(DatabaseConnection.getDatabase()).rejects.toThrow("storage busy");
  const first = DatabaseConnection.getDatabase();
  const second = DatabaseConnection.getDatabase();
  expect(first).toBe(second);
  await expect(first).resolves.toBe(db);
  expect(open).toHaveBeenCalledTimes(2);
  expect(execAsync).toHaveBeenCalledTimes(1);
  expect(execAsync).toHaveBeenCalledWith(Queries.schema);
  expect(getAllAsync).toHaveBeenCalledWith(Queries.columns);
});
