import { WorkoutBrowser, DailyLog } from "@/components";
export default function SavedWorkouts() {
  return (
    <DailyLog>
      <WorkoutBrowser savedOnly />
    </DailyLog>
  );
}
