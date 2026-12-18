import { usePathname, useRouter } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors, Screens } from "@/config";
import { useContent } from "@/hooks";
import { Icons } from "@/icons";

import { CustomPressable, CustomText } from "../ui";
import { styling } from "./styles";

const tabPaths = new Set([
  `/${Screens.ADD}`, `/${Screens.DASHBOARD}`, `/${Screens.DISCOVER}`,
  `/${Screens.GOALS}`, `/${Screens.LOG}`,
]);

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const content = useContent();
  const { top } = useSafeAreaInsets();
  const styles = styling(top);
  const isTab = tabPaths.has(pathname);
  const screen = pathname === "/user/plan" ? "plan" : pathname.split("/").filter(Boolean)[0];

  function pressLeadingButton() {
    if (isTab) router.push("/settings");
    else if (router.canGoBack()) router.back();
    else router.replace("/dashboard");
  }

  return (
    <View style={styles.container}>
      <CustomPressable
        accessibilityLabel={isTab ? content.navigation.settings : content.navigation.back}
        style={styles.pressable}
        onPress={pressLeadingButton}
      >
        {isTab ? <Icons.Settings color={Colors.GREY} size={24} /> : <Icons.ArrowLeft color={Colors.GREY} size={24} />}
      </CustomPressable>
      <CustomText accessibilityRole="header" style={styles.title}>
        {content.router[screen] ?? content.appName}
      </CustomText>
      {isTab ? (
        <CustomPressable accessibilityLabel={content.navigation.profile} style={styles.pressable} onPress={() => router.push("/user")}>
          <Icons.User color={Colors.GREY} size={24} />
        </CustomPressable>
      ) : <View style={styles.spacer} />}
    </View>
  );
}
