import { View, type ViewProps } from "react-native";
import { styles } from "./styles";

export function Box({ style, ...props }: ViewProps) {
  return (
    <View {...props} style={[styles.box, style]} />
  );
}
