import { StyleSheet } from "react-native";
import { Colors } from "@/config";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: Colors.WHITE,
    fontFamily: "SF-Regular",
    fontSize: 32,
    fontWeight: "700",
  },
});
