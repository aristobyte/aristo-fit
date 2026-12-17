import { DailyNutrition } from "../../components/Nutrition/DailyNutrition";
import { ActivitySection, BudgetSection, MeasurementsSection, DailyLog } from "@/components";

export function DashboardScreen() {
  return (
    <DailyLog>
      <DailyNutrition />
      <BudgetSection heading="today" />
      <MeasurementsSection />
      <ActivitySection />
    </DailyLog>
  );
}
