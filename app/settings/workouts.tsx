import { useLocalSearchParams } from "expo-router";
import { WorkoutBrowser, DailyLog } from "@/components";
export default function SavedWorkouts() {
  const { type, request } = useLocalSearchParams<{ type?: string; request?: string }>();
  return (
    <DailyLog key={request ?? type}>
      <WorkoutBrowser initialType={type} savedOnly />
    </DailyLog>
  );
}
