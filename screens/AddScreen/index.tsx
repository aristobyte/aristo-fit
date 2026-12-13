import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";

import { styles } from "./styles";

export const AddScreen = () => {
  return (
    <View style={{ ...styles.container }}>
      <Text accessibilityRole="header" style={styles.title}>
        Add Items
      </Text>
      <StatusBar style="auto" />
    </View>
  );
};
