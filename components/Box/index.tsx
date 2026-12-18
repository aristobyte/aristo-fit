import { View, type ViewProps } from "react-native";
import { useStyles } from "./styles";

export const Box = ({ style, ...props }: ViewProps) => {
  const styles = useStyles();
  return <View {...props} style={[styles.box, style]} />;
};
