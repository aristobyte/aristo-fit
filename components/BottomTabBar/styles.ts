import { StyleSheet } from "react-native";
import {
  Colors,
  BOTTOM_NAVIGATION_HEIGHT,
  BOTTOM_NAVIGATION_Z_INDEX,
} from "@/config";

export const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    backgroundColor: Colors.PRIMARY_BRIGHT,
    elevation: 7,
    flexDirection: "row",
    height: BOTTOM_NAVIGATION_HEIGHT,
    justifyContent: "space-around",
    paddingBottom: 20,
    shadowColor: Colors.BLACK,
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.05,
    shadowRadius: 7,
    top: "auto",
    zIndex: BOTTOM_NAVIGATION_Z_INDEX,
  },
  pressable: {
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  linkContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between",
  },
  text: {
    color: Colors.WHITE,
    fontFamily: "SF-Regular",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 5,
    textAlign: "center",
  },
  active: {},
});
