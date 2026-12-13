import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";

import { styles } from "./styles";

export const LogScreen = () => {
  return (
    <View style={{ ...styles.container }}>
      <Text accessibilityRole="header" style={styles.title}>
        Log
      </Text>
      <StatusBar style="auto" />
    </View>
  );
};
