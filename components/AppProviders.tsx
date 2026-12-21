import { StatusBar } from "expo-status-bar";
import { useTheme } from "@/hooks";
import { Constants } from "@/services";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, type ReactNode } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import {
  PreferencesProvider,
  usePreferences,
  MotionProvider,
  CalendarProvider,
  ConfigProvider,
  ContentProvider,
  ThemeProvider,
  UserDataProvider,
} from "@/context";

export const AppProviders = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>
    <PreferencesProvider>
      <ReadyApp>{children}</ReadyApp>
    </PreferencesProvider>
  </ThemeProvider>
);

const ReadyApp = ({ children }: { children: ReactNode }) => {
  const { loading } = usePreferences();
  const { ready: themeReady, mode, colors } = useTheme();
  const ready = themeReady && !loading;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <ContentProvider>
        <ConfigProvider>
          <UserDataProvider>
            <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
              <StatusBar style={mode === Constants.Themes.DARK ? "light" : "dark"} />
              <MotionProvider>
                <CalendarProvider>{children}</CalendarProvider>
              </MotionProvider>
            </GestureHandlerRootView>
          </UserDataProvider>
        </ConfigProvider>
      </ContentProvider>
    </SafeAreaProvider>
  );
};
