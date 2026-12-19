import type { LogEntry, Editor } from "@/types";
import { createContext } from "react";

export type LogView = {
  date: Date;
  entries: LogEntry[];
  scrollToTop: () => void;
  openEditor: (editor: Editor, action?: "remove") => void;
};

export const LogViewContext = createContext<LogView | null>(null);
