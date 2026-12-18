import { createContext, type ReactNode } from "react";
import { EN_GB, type Content } from "@/content";
import { Constants, type Locale } from "@/services";

const translations: Record<Locale, Content> = { [Constants.Locales.EN_GB]: EN_GB };

export const ContentContext = createContext<Content>(translations[Constants.Locales.EN_GB]);

export function ContentProvider({
  children,
  locale = Constants.Locales.EN_GB,
  value = translations[locale],
}: {
  children: ReactNode;
  locale?: Locale;
  value?: Content;
}) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}
