import { createContext, type ReactNode } from "react";

import { Locales } from "@/config";
import { Data } from "@/data";

export const ContentContext = createContext(Data[Locales.EN_GB]);

export function ContentProvider({ children }: { children: ReactNode }) {
  return <ContentContext.Provider value={Data[Locales.EN_GB]}>{children}</ContentContext.Provider>;
}
