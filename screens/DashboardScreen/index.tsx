import { usePreferences } from "@/context";
import { DailyNutrition, ActivitySection, MeasurementsSection, DailyLog } from "@/components";

export const DashboardScreen = () => {
  const { options } = usePreferences();
  return (
    <DailyLog>
      <DailyNutrition />
      <MeasurementsSection hideWeight={options.hideWeight} />
      {!options.hideActivity && <ActivitySection />}
    </DailyLog>
  );
};
