import { WorkoutLibrary, DailyLog } from "@/components";
export const WorkoutScreen = ({ initialType }: { initialType?: string } = {}) => (
  <DailyLog>
    <WorkoutLibrary initialType={initialType} />
  </DailyLog>
);
