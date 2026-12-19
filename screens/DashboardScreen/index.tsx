import { usePreferences } from "@/context";
import {
  MealsSection,
  DailyNutrition,
  ActivitySection,
  MeasurementsSection,
  DailyLog,
} from "@/components";

export const DashboardScreen = () => {
  const { options } = usePreferences();
  return (
    <DailyLog calendar>
      <DailyNutrition />
      <MeasurementsSection hideWeight={options.hideWeight} />
      {!options.hideActivity && <ActivitySection />}
      <MealsSection />
    </DailyLog>
  );
};
