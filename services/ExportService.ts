import { Platform, Share } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import type { Tables } from "@/models";
import { ConfigService } from "./ConfigService";
import { Constants } from "./Constants";
import { databaseService } from "./DatabaseService";
import type { IExportService } from "./interfaces";

export const ExportService = class ExportService {
  private static decode(value?: string | null): unknown {
    if (value == null) return value;
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  static async createJSON() {
    const [daily_log, local_profile, onboarding, preferences] = await Promise.all([
      databaseService.readAll("daily_log"),
      databaseService.readAll("local_profile"),
      databaseService.readAll("onboarding"),
      databaseService.readAll("preferences"),
    ]);
    const tables = { daily_log, local_profile, onboarding, preferences } satisfies {
      [K in keyof Tables]: Tables[K][];
    };
    const saved = Object.fromEntries(
      tables.preferences.map(({ key, value }) => [
        key,
        key === "options" || key === "achievements" ? ExportService.decode(value) : value,
      ]),
    );
    const options = saved.options;
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        local_profile: tables.local_profile,
        onboarding: tables.onboarding.map((row) => ({
          ...row,
          selection: ExportService.decode(row.selection),
        })),
        preferences: {
          theme: Constants.DEFAULT_THEME,
          ...saved,
          options:
            options === undefined || (options && typeof options === "object" && !Array.isArray(options))
              ? { ...ConfigService.defaults.preferences, ...options }
              : options,
        },
        daily_log: tables.daily_log.map((row) => ({
          ...row,
          session: ExportService.decode(row.session),
        })),
      },
      null,
      2,
    );
  }

  static async exportData(title: string) {
    const json = await ExportService.createJSON();
    const name = `aristo-fit-${Date.now()}`;
    if (Platform.OS === "android") {
      const storage = FileSystem.StorageAccessFramework;
      const folder = await storage.requestDirectoryPermissionsAsync();
      if (!folder.granted) return;
      const uri = await storage.createFileAsync(folder.directoryUri, name, "application/json");
      await storage.writeAsStringAsync(uri, json);
      return;
    }
    if (Platform.OS !== "ios") {
      await Share.share({ title, message: json });
      return;
    }
    if (!FileSystem.cacheDirectory) throw new Error("Export cache unavailable");
    const url = FileSystem.cacheDirectory + name + ".json";
    try {
      await FileSystem.writeAsStringAsync(url, json);
      await Share.share({ title, url });
    } finally {
      await FileSystem.deleteAsync(url, { idempotent: true });
    }
  }
} satisfies IExportService;
