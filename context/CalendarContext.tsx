import { createContext, useContext, useState, type ReactNode } from "react";
type Selection = { date?: Date; select: (date?: Date) => void };
const CalendarContext = createContext<Selection | null>(null);
export function CalendarProvider({ children }: { children: ReactNode }) {
  const [date, select] = useState<Date>();
  return <CalendarContext.Provider value={{ date, select }}>{children}</CalendarContext.Provider>;
}
export function useCalendar() {
  const shared = useContext(CalendarContext);
  const [date, select] = useState<Date>();
  return shared ?? { date, select };
}
