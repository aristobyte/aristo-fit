import { TrainingSchedule, WorkoutLibrary, DailyLog } from "@/components";
export const WorkoutScreen = ({ initialType }: { initialType?: string } = {}) => (
  <DailyLog tabbed>
    <TrainingSchedule />
    <WorkoutLibrary initialType={initialType} />
  </DailyLog>
);
