import { useContent, useTheme } from "@/hooks";
import { JourneyService, PlanningService } from "@/services";
import type { Choices, PlanType } from "@/types";
import { Box } from "../Box";
import { CustomText } from "../ui";

export const TargetPreview = ({ goal, values }: { goal: PlanType; values: Choices }) => {
  const targets = PlanningService.targets(JourneyService.buildProfile(goal, values, false));
  const { planner, quantity, plan } = useContent();
  const { colors } = useTheme();
  return (
    <Box>
      {targets ? (
        <>
          <CustomText style={{ color: colors.accent, fontWeight: "600" }}>{planner.range}</CustomText>
          <CustomText style={{ fontWeight: "600", fontSize: 20 }}>
            {PlanningService.range(targets.calories)
              .map((kcal) => quantity(kcal, "calories"))
              .join(" – ")}
          </CustomText>
          <CustomText>{plan.macros(targets)}</CustomText>
          <CustomText style={{ color: colors.secondaryText, fontSize: 14 }}>
            {planner.explain}
          </CustomText>
        </>
      ) : (
        <CustomText>{planner.missing}</CustomText>
      )}
    </Box>
  );
};
