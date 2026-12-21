import { usePreferences } from "@/context";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as React from "react";
import { Keyboard, Platform, View } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";

import { CustomPressable, CustomText } from "../ui";

import { useTheme, useContent } from "@/hooks";
import { Constants, Utils } from "@/services";

import { useStyles } from "./styles";

export const BottomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const content = useContent();
  const { options: preferences } = usePreferences();
  const { bottom, left, right } = useSafeAreaInsets();
  const [typing, setTyping] = React.useState(false);

  React.useEffect(() => {
    if (Platform.OS !== "android") return;
    const show = Keyboard.addListener("keyboardDidShow", () => setTyping(true));
    const hide = Keyboard.addListener("keyboardDidHide", () => setTyping(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const onPress = React.useCallback(
    (target: string, routeName: string, isActive?: boolean) => {
      const event = navigation.emit({
        type: "tabPress",
        target,
        canPreventDefault: true,
      });

      if (!isActive && !event.defaultPrevented) {
        navigation.navigate(routeName);
      }
    },
    [navigation],
  );

  if (typing) return null;

  return (
    <View
      style={[
        styles.container,
        {
          paddingLeft: left,
          paddingRight: right,
          paddingBottom: bottom + Constants.BOTTOM_NAVIGATION_PADDING,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isActive = state.index === index;

        return (
          <CustomPressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? content.router[route.name]}
            onPress={() => onPress(route.key, route.name, isActive)}
            style={styles.pressable}
          >
            <View style={[styles.linkContainer, !preferences.tabLabels && isActive && styles.highlight]}>
              {Utils.renderIcon(route.name, {
                size: Constants.BOTTOM_NAVIGATION_ICON_SIZE,
                color: isActive ? colors.accent : colors.secondaryText,
              })}
              {preferences.tabLabels && (
                <CustomText
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  maxFontSizeMultiplier={1.3}
                  style={{
                    ...styles.text,
                    color: isActive ? colors.accent : colors.secondaryText,
                  }}
                >
                  {content.router[route.name]}
                </CustomText>
              )}
            </View>
          </CustomPressable>
        );
      })}
    </View>
  );
};
