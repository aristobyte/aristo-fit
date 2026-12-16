import { ActivitySection, AddFoodSection, MeasurementsSection, DailyLog } from "@/components";

export function AddScreen() {
  return (
    <DailyLog>
      <AddFoodSection />
      <MeasurementsSection />
      <ActivitySection />
    </DailyLog>
  );
}
