import * as React from "react";
import { View } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";

import { CustomPressable, CustomText } from "../ui";

import { useTheme, useContent } from "@/hooks";
import { Constants, Utils } from "@/services";

import { useStyles } from "./styles";

export const BottomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const content = useContent();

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

  return (
    <View style={styles.container}>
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
            style={[styles.pressable, { flex: 1 }]}
          >
            <View style={styles.linkContainer}>
              {Utils.renderIcon(route.name, {
                size: Constants.BOTTOM_NAVIGATION_ICON_SIZE,
                color: isActive ? colors.accent : colors.secondaryText,
              })}
              <CustomText
                style={{
                  ...styles.text,
                  color: isActive ? colors.accent : colors.secondaryText,
                }}
              >
                {content.router[route.name]}
              </CustomText>
            </View>
          </CustomPressable>
        );
      })}
    </View>
  );
};
