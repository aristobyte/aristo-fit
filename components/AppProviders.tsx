import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, type ReactNode } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ContentProvider, UserDataProvider } from "@/context";

void SplashScreen.preventAutoHideAsync();

export function AppProviders({ children }: { children: ReactNode }) {
  const [fontsLoaded, fontError] = useFonts({
    "SF-Regular": require("@/assets/fonts/SF-Pro-Display-Regular.otf"),
    "SF-Semibold": require("@/assets/fonts/SF-Pro-Display-Semibold.otf"),
    "SF-Thin": require("@/assets/fonts/SF-Pro-Display-Thin.otf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) void SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;
  return (
    <SafeAreaProvider>
      <ContentProvider>
        <UserDataProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>{children}</GestureHandlerRootView>
        </UserDataProvider>
      </ContentProvider>
    </SafeAreaProvider>
  );
}
