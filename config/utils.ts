import * as React from "react";
import type { ImageSourcePropType } from "react-native";

import type { useLogEditor } from "@/hooks";
// The screens barrel imports Discover, which reads Utils.getImage during initialisation.
import { LogEditorScreen } from "../screens/LogEditorScreen";
import { RemoveLogEntryScreen } from "../screens/RemoveLogEntryScreen";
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
  defaults?: Omit<LogEntry, "id" | "kind">;
};

const images = {
  logo: require("@/assets/images/logo.png"),
  user: require("@/assets/images/user.png"),
  meal1: require("@/assets/images/meals/1.jpg"),
  meal2: require("@/assets/images/meals/2.jpg"),
  meal3: require("@/assets/images/meals/3.jpg"),
  meal4: require("@/assets/images/meals/4.jpg"),
  meal5: require("@/assets/images/meals/5.jpg"),
  meal6: require("@/assets/images/meals/6.jpg"),
  meal7: require("@/assets/images/meals/7.jpg"),
  meal8: require("@/assets/images/meals/8.jpg"),
  meal9: require("@/assets/images/meals/9.jpg"),
  meal10: require("@/assets/images/meals/10.jpg"),
  meal11: require("@/assets/images/meals/11.jpg"),
  meal12: require("@/assets/images/meals/12.jpg"),
  meal13: require("@/assets/images/meals/13.jpg"),
  meal14: require("@/assets/images/meals/14.jpg"),
  meal15: require("@/assets/images/meals/15.jpg"),
  meal16: require("@/assets/images/meals/16.jpg"),
  meal17: require("@/assets/images/meals/17.jpg"),
  meal18: require("@/assets/images/meals/18.jpg"),
  meal19: require("@/assets/images/meals/19.jpg"),
  meal20: require("@/assets/images/meals/20.jpg"),
  meal21: require("@/assets/images/meals/21.jpg"),
  meal22: require("@/assets/images/meals/22.jpg"),
  meal23: require("@/assets/images/meals/23.jpg"),
  meal24: require("@/assets/images/meals/24.jpg"),
  meal25: require("@/assets/images/meals/25.jpg"),
  meal26: require("@/assets/images/meals/26.jpg"),
  meal27: require("@/assets/images/meals/27.jpg"),
  meal28: require("@/assets/images/meals/28.jpg"),
  meal29: require("@/assets/images/meals/29.jpg"),
  meal30: require("@/assets/images/meals/30.jpg"),
  meal31: require("@/assets/images/meals/31.jpg"),
  meal32: require("@/assets/images/meals/32.jpg"),
  meal33: require("@/assets/images/meals/33.jpg"),
  meal34: require("@/assets/images/meals/34.jpg"),
  meal35: require("@/assets/images/meals/35.jpg"),
  meal36: require("@/assets/images/meals/36.jpg"),
  meal37: require("@/assets/images/meals/37.jpg"),
  meal38: require("@/assets/images/meals/38.jpg"),
  meal39: require("@/assets/images/meals/39.jpg"),
  meal40: require("@/assets/images/meals/40.jpg"),
  meal41: require("@/assets/images/meals/41.jpg"),
  meal42: require("@/assets/images/meals/42.jpg"),
  meal43: require("@/assets/images/meals/43.jpg"),
  meal44: require("@/assets/images/meals/44.jpg"),
} satisfies Record<string, ImageSourcePropType>;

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
  public static getImage(key: keyof typeof images): ImageSourcePropType {
    return images[key];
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
