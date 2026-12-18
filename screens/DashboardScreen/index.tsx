import {
  DailyNutrition,
  ActivitySection,
  BudgetSection,
  MeasurementsSection,
  DailyLog,
} from "@/components";

export const DashboardScreen = () => {
  return (
    <DailyLog>
      <DailyNutrition />
      <BudgetSection heading="today" />
      <MeasurementsSection />
      <ActivitySection />
    </DailyLog>
  );
};
