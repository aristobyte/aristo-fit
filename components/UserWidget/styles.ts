import { Colors } from "@/config";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.PRIMARY_BRIGHT,
    borderRadius: 8,
    padding: 20,
    width: "100%",
  },
  innerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    color: Colors.WHITE,
    fontSize: 22,
    fontWeight: "600",
  },
  subtitle: {
    color: Colors.TINT,
    fontSize: 18,
    fontWeight: "500",
    marginTop: 5,
    marginBottom: 8,
  },
  description: {
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
    marginVertical: 2,
  },
  descriptionText: {
    color: Colors.GREY,
    fontSize: 16,
    fontWeight: "500",
  },
  pressables: {
    flexDirection: "row",
    gap: 15,
    marginTop: 10,
  },
  profile: {
    alignItems: "center",
    backgroundColor: Colors.PRIMARY,
    borderRadius: 100,
    height: 100,
    justifyContent: "center",
    overflow: "hidden",
    padding: 10,
    width: 100,
  },
  profileImg: {
    width: "100%",
    height: "100%",
  },
});
