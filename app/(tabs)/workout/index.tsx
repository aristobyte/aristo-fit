import { useLocalSearchParams } from "expo-router";
import { WorkoutScreen } from "@/screens";
export default function Workout() {
  const { type, request } = useLocalSearchParams<{ type?: string; request?: string }>();
  return <WorkoutScreen key={request ?? type} initialType={type} />;
}
