import type { ReactNode } from "react";
import { useTheme } from "@/hooks";
import { Utils } from "@/services";
import type { AccentTone } from "@/types";
import { Box } from "./Box";

export const PlanCard = ({ children, highlight }: { children: ReactNode; highlight?: AccentTone }) => {
  const { colors } = useTheme();
  return (
    <Box
      style={
        highlight && {
          alignSelf: "stretch",
          backgroundColor: Utils.mix(colors.surface, colors[highlight], 0.09),
          borderWidth: 1,
          borderColor: Utils.mix(colors.surface, colors[highlight], 0.26),
          padding: 12,
        }
      }
    >
      {children}
    </Box>
  );
};
