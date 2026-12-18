import {
  ActivitySection,
  BudgetSection,
  MealsSection,
  MeasurementsSection,
  DailyLog,
} from "@/components";

export const LogScreen = () => {
  return (
    <DailyLog>
      <BudgetSection />
      <MeasurementsSection />
      <ActivitySection />
      <MealsSection />
    </DailyLog>
  );
};
