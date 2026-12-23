import { PlannedMeals, DailyNutrition, TrainingSchedule, DailyLog } from "@/components";

export function DashboardScreen() {
  return (
    <DailyLog tabbed calendar showEmptyDay={false}>
      <DailyNutrition />
      <TrainingSchedule />
      <PlannedMeals />
    </DailyLog>
  );
}
