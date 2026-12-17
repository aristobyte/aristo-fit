import { createContext } from "react";

import type { LogEntry } from "@/models";
import type { Editor } from "@/config";

export type LogView = {
  date: Date;
  entries: LogEntry[];
  scrollToTop: () => void;
  openEditor: (editor: Editor) => void;
};

export const LogViewContext = createContext<LogView | null>(null);
