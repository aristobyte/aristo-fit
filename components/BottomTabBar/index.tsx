import { View, Pressable, Text } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";

import { Colors, Screens } from "@/config";
import { Icons, IconPropsType } from "@/icons";
import { useApplicationDimensions } from "@/hooks";

import { styles } from "./styles";

const renderIcon = (screenKey: string, props: IconPropsType) => {
  switch (screenKey) {
    case Screens.DASHBOARD:
      return <Icons.Dashboard {...props} />;
    case Screens.LOG:
      return <Icons.LayersPlus {...props} />;
    case Screens.ADD:
      return <Icons.CirclePlus {...props} />;
    case Screens.GOALS:
      return <Icons.Crown {...props} />;
    case Screens.DISCOVER:
      return <Icons.Map {...props} />;
    default:
      return null;
  }
};

export const BottomTabBar = ({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) => {
  const { width } = useApplicationDimensions();

  const onPress = (target: string, routeName: string, isActive?: boolean) => {
    const event = navigation.emit({
      type: "tabPress",
      target,
      canPreventDefault: true,
    });

    if (!isActive && !event.defaultPrevented) {
      navigation.navigate(routeName);
    }
  };

  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isActive = state.index === index;

        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityState={isActive ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={() => onPress(route.key, route.name, isActive)}
            style={[styles.pressable, { flex: 1 }]}
          >
            <View style={styles.linkContainer}>
              {renderIcon(route.name, {
                size: 30,
                color: isActive ? Colors.TINT : Colors.GREY,
              })}
              <Text
                style={{
                  ...styles.text,
                  color: isActive ? Colors.TINT : Colors.GREY,
                }}
              >
                {route.name}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};
