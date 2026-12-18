import { ActivitySection, AddFoodSection, MeasurementsSection, DailyLog } from "@/components";

export const AddScreen = () => {
  return (
    <DailyLog>
      <AddFoodSection />
      <MeasurementsSection />
      <ActivitySection />
    </DailyLog>
  );
};
