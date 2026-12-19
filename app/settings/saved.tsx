import { useLocalSearchParams } from "expo-router";
import { DailyLog, RecipeBrowser } from "@/components";

export default function Saved() {
  const { type, request } = useLocalSearchParams<{ type?: string; request?: string }>();
  return (
    <DailyLog key={request ?? type}>
      <RecipeBrowser initialType={type} savedOnly />
    </DailyLog>
  );
}
