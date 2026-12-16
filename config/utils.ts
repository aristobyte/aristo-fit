import * as React from "react";
import { ImageSourcePropType } from "react-native";

import type { useLogEditor } from "@/hooks";
import { LogEditorScreen, RemoveLogEntryScreen } from "@/screens";
import { Screens } from "./constants";
import type { EntryKind, LogEntry, LogKind } from "../models/logEntry";

export type SheetScreenId = Screens.LOG_EDITOR | Screens.REMOVE_LOG_ENTRY;

export type LogSheetScreenProps = {
  form: ReturnType<typeof useLogEditor>;
  dismiss: () => void;
  toggleConfirmation: () => void;
};

export type SheetScreenProps = Omit<LogSheetScreenProps, "dismiss">;

export type Editor = {
  kind: LogKind;
  named: boolean;
  entry?: LogEntry;
  defaults?: Pick<LogEntry, "name" | "value">;
};

export class Utils {
  public static meals: EntryKind[] = [
    "breakfast",
    "morningSnack",
    "lunch",
    "afternoonSnack",
    "dinner",
  ];
  public static renderScreen(id: SheetScreenId, props: LogSheetScreenProps) {
    switch (id) {
      case Screens.LOG_EDITOR:
        return React.createElement(LogEditorScreen, props);
      case Screens.REMOVE_LOG_ENTRY:
        return React.createElement(RemoveLogEntryScreen, props);
    }
  }
  public static getImage(key: string) {
    return (
      {
        logo: require(`@/assets/images/logo.png`),
        user: require(`@/assets/images/user.png`),
      } as unknown as { [key: string]: ImageSourcePropType }
    )[key];
  }
  public static totalFood(entries: LogEntry[]) {
    return entries.reduce(
      (sum, entry) =>
        entry.name !== null && entry.kind !== "exercise"
          ? sum + entry.value
          : sum,
      0,
    );
  }
}
