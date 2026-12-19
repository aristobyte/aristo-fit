import { View } from "react-native";
import { Illustrations, type Scene } from "@/illustrations";
import { useTheme } from "@/hooks";
import { Box } from "./Box";
import { Button, CustomText } from "./ui";
export const EmptyState = ({
  scene,
  title,
  detail,
  action,
  compact = false,
}: {
  scene: Scene;
  title: string;
  detail?: string;
  action?: { label: string; onPress: () => void };
  compact?: boolean;
}) => {
  const { colors } = useTheme();
  return (
    <Box style={{ width: "100%", alignItems: "center", paddingVertical: compact ? 6 : 20, gap: 10 }}>
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        <Illustrations.EmptyScene scene={scene} size={compact ? 138 : 222} />
      </View>
      <CustomText style={{ textAlign: "center", fontSize: 19, fontWeight: "600" }}>{title}</CustomText>
      {detail && (
        <CustomText
          style={{ textAlign: "center", color: colors.secondaryText, lineHeight: 21, maxWidth: 310 }}
        >
          {detail}
        </CustomText>
      )}
      {action && (
        <Button onPress={action.onPress} pressableStyle={{ marginTop: 4 }}>
          {action.label}
        </Button>
      )}
    </Box>
  );
};
