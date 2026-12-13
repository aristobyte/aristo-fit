import { Locales } from "@/config";
import { Data } from "@/data";
import * as React from "react";

export const getLocale = (): Locales => {
  // TODO: @DATA - implement locale detection and add in settings language settings
  return Locales.EN_GB;
};

export type ContentProviderPropsType = {
  children: React.ReactNode;
};

export type ContentContextType = (typeof Data)[Locales.EN_GB];

export const ContentContext = React.createContext<ContentContextType>(
  Data[Locales.EN_GB],
);

export const ContentProvider = ({ children }: ContentProviderPropsType) => {
  const [content, setContent] = React.useState<any>(Data[Locales.EN_GB]);

  React.useEffect(() => {
    (async () => {
      try {
        // TODO: @API - read from device local storage
        setContent(Data[getLocale()]);
      } catch (error) {
        console.error("ERROR: ", error);
      }
    })();
  }, []);

  return (
    <ContentContext.Provider value={content}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = (): ContentContextType => {
  const context = React.useContext(ContentContext);
  if (context === null) {
    throw new Error('Failed to access content context: "context" is null');
  }

  return context;
};
