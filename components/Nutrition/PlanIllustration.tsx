import type { PlanType } from "@/types";
import Svg, { Circle, G } from "react-native-svg";
import { Utils } from "@/services";

import { useTheme, useConfig } from "@/hooks";

export const PlanIllustration = ({ type }: { type: PlanType }) => {
  const { colors } = useTheme();
  const { planColors } = useConfig();
  const accent = colors[planColors[type]];
  return (
    <Svg color={accent} width={76} height={76} viewBox="0 0 80 80" accessible={false}>
      <Circle cx={40} cy={40} r={39} fill={accent} fillOpacity={0.12} />
      <G fill="none" stroke={colors.text} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        {Utils.renderIllustration(type)}
      </G>
    </Svg>
  );
};
