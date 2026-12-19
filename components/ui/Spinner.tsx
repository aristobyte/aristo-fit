import { ActivityIndicator, View } from "react-native";
import { useTheme, useContent } from "@/hooks";
import { CustomText } from "./Primitives";
export const Spinner = ({ label }: { label?: string }) => {
  const { colors } = useTheme();
  const { common } = useContent();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      accessibilityLabel={label ?? common.loading}
      style={{
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 12,
        flexDirection: "row",
        gap: 10,
      }}
    >
      <View style={{ borderRadius: 18, backgroundColor: colors.selected, padding: 7 }}>
        <ActivityIndicator color={colors.accent} />
      </View>
      {label && <CustomText style={{ color: colors.secondaryText }}>{label}</CustomText>}
    </View>
  );
};
