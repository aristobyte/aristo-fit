import { act, renderHook, waitFor } from "@testing-library/react-native";
import { useDailyLog, useRecentFoods, useUserData } from "@/hooks";
import { UserDataProvider } from "@/context";
import { LogService, ProfileService, Utils } from "@/services";
import type { LogEntry, RecentFood } from "@/types";

jest.mock("expo-router", () => ({ useFocusEffect: jest.fn() }));
afterEach(() => jest.restoreAllMocks());

function pending<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

test("late responses cannot replace a different day's log and future dates are ignored", async () => {
  const today = new Date(2028, 2, 1, 12);
  jest.spyOn(Utils, "today").mockReturnValue({ date: today, key: "2028-03-01" });
  const request = pending<LogEntry[]>();
  const read = jest
    .spyOn(LogService, "readLog")
    .mockReturnValueOnce(request.promise)
    .mockResolvedValue([]);
  const { result } = renderHook(() => useDailyLog());
  act(() => result.current.selectDay(Utils.shiftDate(today, 1)));
  expect(read).toHaveBeenCalledTimes(1);
  act(() => result.current.selectDay(Utils.shiftDate(today, -1)));
  await waitFor(() => expect(result.current.entries).toEqual([]));
  expect(read).toHaveBeenLastCalledWith("2028-02-29");
  await act(async () => request.resolve([{ id: 1, kind: "water", name: null, value: 300 }]));
  expect(result.current.entries).toEqual([]);
});

test("retry recovers recent foods and ignores an older response even after it eventually resolves", async () => {
  const stale = pending<RecentFood[]>();
  const recent = [{ kind: "lunch", name: "Rice", value: 150 }] as const;
  jest
    .spyOn(LogService, "readRecentFoods")
    .mockRejectedValueOnce(new Error("busy"))
    .mockReturnValueOnce(stale.promise)
    .mockResolvedValue([...recent]);
  const { result } = renderHook(() => useRecentFoods());
  await waitFor(() => expect(result.current.failed).toBe(true));
  act(() => result.current.reload());
  expect(result.current.failed).toBe(false);
  act(() => result.current.reload());
  await waitFor(() => expect(result.current.foods).toEqual(recent));
  await act(async () => stale.resolve([]));
  expect(result.current.foods).toEqual(recent);
});

test("profile reload clears read errors and a failed rename keeps the persisted identity", async () => {
  jest
    .spyOn(ProfileService, "readProfileName")
    .mockRejectedValueOnce(new Error("busy"))
    .mockResolvedValue("Alex");
  jest
    .spyOn(ProfileService, "saveProfileName")
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValue(undefined);
  const { result } = renderHook(() => useUserData(), { wrapper: UserDataProvider });
  await waitFor(() => expect(result.current.error).toBe(true));
  await act(async () => result.current.reload());
  expect(result.current).toMatchObject({ error: false, ready: true, userData: { displayName: "Alex" } });
  await expect(result.current.updateDisplayName("Jules")).rejects.toThrow("offline");
  expect(result.current.userData.displayName).toBe("Alex");
  await act(async () => result.current.updateDisplayName("Jules"));
  expect(result.current.userData.displayName).toBe("Jules");
});
