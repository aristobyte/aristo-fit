import type { ReactElement } from "react";
import { render } from "@testing-library/react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";

export function renderScreen(element: ReactElement) {
  return render(
    <SafeAreaInsetsContext.Provider value={{ top: 0, bottom: 0, left: 0, right: 0 }}>
      {element}
    </SafeAreaInsetsContext.Provider>,
  );
}
