import * as React from "react";
import { View, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, usePathname } from "expo-router";

import { Screens, HEADER_HEIGHT, Colors } from "@/config";
import { Icons } from "@/icons";

import { styling } from "./styles";
import { useContent } from "@/context";

export const Header = () => {
  const navigation = useNavigation<AppNavigationProps>();
  const pathname = usePathname();
  const content = useContent();
  const { top: paddingTop } = useSafeAreaInsets();
  const styles = styling({ paddingTop, height: HEADER_HEIGHT });

  const isRouteLocationTopLevel = React.useMemo(
    () =>
      [
        `/${Screens.ADD}`,
        `/${Screens.DASHBOARD}`,
        `/${Screens.DISCOVER}`,
        `/${Screens.GOALS}`,
        `/${Screens.LOG}`,
      ].some((p) => p.includes(pathname)),
    [pathname],
  );

  const activeScreen = React.useMemo(
    () => pathname.split("/").filter(Boolean).at(-1),
    [pathname],
  );

  const goBack = React.useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const goTo = React.useCallback(
    (routeName: string) => {
      navigation.navigate(routeName);
    },
    [navigation],
  );

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.pressable}
        onPress={() =>
          isRouteLocationTopLevel ? goTo(Screens.SETTINGS) : goBack()
        }
      >
        {isRouteLocationTopLevel ? (
          <Icons.Settings color={Colors.GREY} size={24} />
        ) : (
          <Icons.ArrowLeft color={Colors.GREY} size={24} />
        )}
      </Pressable>
      <Text accessibilityRole="header" style={styles.title}>
        {content.router[activeScreen!]}
      </Text>
      <Pressable
        disabled={!isRouteLocationTopLevel}
        style={[
          styles.pressable,
          !isRouteLocationTopLevel && styles.hiddenPressable,
        ]}
        onPress={() => isRouteLocationTopLevel && goTo(Screens.USER)}
      >
        <Icons.User color={Colors.GREY} size={24} />
        {/* TODO: @IMAGE 
        <Image
          style={styles.profileImg}
          source={getImage("logo")}
          resizeMode="contain"
        /> */}
      </Pressable>
    </View>
  );
};
