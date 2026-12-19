import {
  ActivitySection,
  BudgetSection,
  MealsSection,
  MeasurementsSection,
  DailyLog,
} from "@/components";

export const LogScreen = () => {
  return (
    <DailyLog calendar>
      <BudgetSection />
      <MeasurementsSection />
      <ActivitySection />
      <MealsSection />
    </DailyLog>
  );
};
