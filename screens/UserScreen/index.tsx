import { StatusBar } from "expo-status-bar";
import { ScrollView } from "react-native-gesture-handler";

import { UserWidget } from "@/components";
import { styles } from "./styles";

export const UserScreen = () => {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <UserWidget />
      <StatusBar style="auto" />
    </ScrollView>
  );
};
