import { ActivitySection, BudgetSection, DailyLog, MealsSection, MeasurementsSection } from "@/components";

export const LogScreen = () => (
  <DailyLog>
    <BudgetSection />
    <MeasurementsSection />
    <ActivitySection />
    <MealsSection />
  </DailyLog>
);
