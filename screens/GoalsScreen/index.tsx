import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";

import { styles } from "./styles";

export const GoalsScreen = () => {
  return (
    <View style={{ ...styles.container }}>
      <Text accessibilityRole="header" style={styles.title}>
        Goals
      </Text>
      <StatusBar style="auto" />
    </View>
  );
};
