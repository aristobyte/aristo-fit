import { ActivitySection, BudgetSection, DailyLog, MeasurementsSection } from "@/components";

export const DashboardScreen = () => (
  <DailyLog>
    <BudgetSection title="Today" />
    <MeasurementsSection />
    <ActivitySection />
  </DailyLog>
);
