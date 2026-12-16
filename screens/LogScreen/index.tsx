import { ActivitySection, BudgetSection, MealsSection, MeasurementsSection, DailyLog } from "@/components";

export function LogScreen() {
  return (
    <DailyLog>
      <BudgetSection />
      <MeasurementsSection />
      <ActivitySection />
      <MealsSection />
    </DailyLog>
  );
}
