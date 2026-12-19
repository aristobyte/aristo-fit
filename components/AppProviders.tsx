import { fonts } from "@/assets";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "@/hooks";
import { Constants } from "@/services";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, type ReactNode } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import {
  PreferencesProvider,
  MotionProvider,
  CalendarProvider,
  ConfigProvider,
  ContentProvider,
  ThemeProvider,
  UserDataProvider,
} from "@/context";

export const AppProviders = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>
    <ReadyApp>{children}</ReadyApp>
  </ThemeProvider>
);

const ReadyApp = ({ children }: { children: ReactNode }) => {
  const { ready, mode, colors } = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    [Constants.Fonts.REGULAR]: fonts.regular,
    [Constants.Fonts.SEMIBOLD]: fonts.semibold,
    [Constants.Fonts.THIN]: fonts.thin,
  });

  useEffect(() => {
    if (ready && (fontsLoaded || fontError)) void SplashScreen.hideAsync();
  }, [ready, fontsLoaded, fontError]);

  if (!ready || (!fontsLoaded && !fontError)) return null;
  return (
    <SafeAreaProvider>
      <ContentProvider>
        <ConfigProvider>
          <UserDataProvider>
            <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
              <StatusBar style={mode === Constants.Themes.DARK ? "light" : "dark"} />
              <PreferencesProvider>
                <MotionProvider>
                  <CalendarProvider>{children}</CalendarProvider>
                </MotionProvider>
              </PreferencesProvider>
            </GestureHandlerRootView>
          </UserDataProvider>
        </ConfigProvider>
      </ContentProvider>
    </SafeAreaProvider>
  );
};
