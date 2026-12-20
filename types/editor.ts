import type { useLogEditor } from "@/hooks";
import type { Constants } from "@/services";
import type { EntryKind, LogEntry, LogKind } from "./log";

export type SheetScreenId =
  | typeof Constants.Screens.LOG_EDITOR
  | typeof Constants.Screens.REMOVE_LOG_ENTRY;

export interface LogSheetScreenProps {
  form: ReturnType<typeof useLogEditor>;
  dismiss: () => void;
  directRemoval: boolean;
  chooser?: EntryKind;
  open: (editor: Editor) => void;
  afterClose: (action: () => void) => void;
  toggleConfirmation: () => void;
}

export type SheetScreenProps = Omit<LogSheetScreenProps, "dismiss">;

export interface Editor {
  kind: LogKind;
  named: boolean;
  create?: boolean;
  pick?: boolean;
  exerciseId?: string;
  sessionMinutes?: number;
  notes?: string;
  entry?: LogEntry;
  defaults?: Omit<LogEntry, "id" | "kind">;
}
