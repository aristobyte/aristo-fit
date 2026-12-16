import * as React from "react";
import { LogViewContext } from "@/context";

export function useLogView() {
  const view = React.useContext(LogViewContext);
  if (!view) throw new Error("Log sections must be rendered inside DailyLog.");
  return view;
}
