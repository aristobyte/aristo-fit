import { ActivitySection, AddFoodSection, DailyLog, MeasurementsSection } from "@/components";

export const AddScreen = () => (
  <DailyLog>
    <AddFoodSection />
    <MeasurementsSection />
    <ActivitySection />
  </DailyLog>
);
