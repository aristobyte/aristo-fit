import { usePathname, useRouter } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Constants } from "@/services";
import { useTheme, useContent } from "@/hooks";
import { Illustrations } from "@/illustrations";
import { Icons } from "@/icons";

import { CustomPressable, CustomText } from "../ui";
import { useStyles } from "./styles";

const tabPaths = new Set([
  `/${Constants.Screens.ADD}`,
  `/${Constants.Screens.DASHBOARD}`,
  `/${Constants.Screens.DISCOVER}`,
  `/${Constants.Screens.WORKOUT}`,
  `/${Constants.Screens.LOG}`,
]);

export const Header = () => {
  const { colors } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const pathname = usePathname();
  const content = useContent();
  const detailTitle: Record<string, string> = {
    "/user/my-workout": content.planner.my,
    "/user/edit": content.profile.edit,
    "/settings/workouts": content.training.saved,
    "/settings/saved": content.extras.favourites,
    "/settings/shopping": content.extras.shopping,
    "/settings/faq": content.settings.FAQ,
    "/settings/help-articles": content.extras.help,
  };
  const { top } = useSafeAreaInsets();

  const recipe = pathname.startsWith("/recipe/");
  const isTab = tabPaths.has(pathname);
  const screen = pathname === "/user/plan" ? "plan" : pathname.split("/").filter(Boolean)[0];

  const pressLeadingButton = () => {
    if (isTab) router.push("/settings");
    else if (router.canGoBack()) router.back();
    else router.replace(recipe ? "/discover" : "/dashboard");
  };

  return (
    <View style={[styles.container, { paddingTop: top, minHeight: top + Constants.HEADER_HEIGHT }]}>
      <CustomPressable
        accessibilityLabel={
          recipe ? content.library.back : isTab ? content.navigation.settings : content.navigation.back
        }
        style={[
          styles.pressable,
          recipe && { width: "auto", paddingHorizontal: 12, flexDirection: "row", gap: 6 },
        ]}
        onPress={pressLeadingButton}
      >
        {isTab ? (
          <Icons.Settings color={colors.secondaryText} size={Constants.HEADER_ICON_SIZE} />
        ) : (
          <Icons.ArrowLeft color={colors.secondaryText} size={Constants.HEADER_ICON_SIZE} />
        )}
        {recipe && <CustomText>{content.library.back}</CustomText>}
      </CustomPressable>
      {!recipe && (
        <View style={styles.heading}>
          {screen === Constants.Screens.DASHBOARD && <Illustrations.AristoFit width={40} />}
          <CustomText accessibilityRole="header" style={styles.title}>
            {detailTitle[pathname] ?? content.router[screen] ?? content.appName}
          </CustomText>
        </View>
      )}
      {isTab ? (
        <CustomPressable
          accessibilityLabel={content.navigation.profile}
          style={styles.pressable}
          onPress={() => router.push("/user")}
        >
          <Icons.User color={colors.secondaryText} size={Constants.HEADER_ICON_SIZE} />
        </CustomPressable>
      ) : (
        <View style={styles.spacer} />
      )}
    </View>
  );
};
