import { BudgetSection, AchievementsSection, DailyLog } from "@/components";

export const GoalsScreen = () => {
  return (
    <DailyLog>
      <BudgetSection heading="goal" />
      <AchievementsSection />
    </DailyLog>
  );
};
