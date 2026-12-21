import { createContext, type ReactNode } from "react";
import { translations, type Content } from "@/content";
import { Constants, type Locale } from "@/constants";
import { usePreferences } from "./PreferencesContext";

export const ContentContext = createContext<Content>(translations[Constants.Locales.EN_GB]);

export function ContentProvider({
  children,
  locale,
  value,
}: {
  children: ReactNode;
  locale?: Locale;
  value?: Content;
}) {
  const { options } = usePreferences();
  return (
    <ContentContext.Provider value={value ?? translations[locale ?? options.locale]}>
      {children}
    </ContentContext.Provider>
  );
}
