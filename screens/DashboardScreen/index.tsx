import { usePreferences } from "@/context";
import {
  PlannedMeals,
  DailyNutrition,
  ActivitySection,
  MeasurementsSection,
  DailyLog,
} from "@/components";

export const DashboardScreen = () => {
  const { options } = usePreferences();
  return (
    <DailyLog tabbed calendar>
      <DailyNutrition />
      <MeasurementsSection hideWeight={options.hideWeight} />
      {!options.hideActivity && <ActivitySection />}
      <PlannedMeals />
    </DailyLog>
  );
};
