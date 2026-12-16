import { ActivitySection, BudgetSection, MeasurementsSection, DailyLog } from "@/components";

export function DashboardScreen() {
  return (
    <DailyLog>
      <BudgetSection heading="today" />
      <MeasurementsSection />
      <ActivitySection />
    </DailyLog>
  );
}
