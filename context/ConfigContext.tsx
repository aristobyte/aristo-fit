import type { AppConfig } from "@/types";
import { createContext, type ReactNode } from "react";
import { ConfigService } from "@/services";

export const ConfigContext = createContext<AppConfig>(ConfigService.defaults);

export function ConfigProvider({
  children,
  value = ConfigService.defaults,
}: {
  children: ReactNode;
  value?: AppConfig;
}) {
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}
