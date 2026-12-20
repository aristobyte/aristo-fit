import { useLocalSearchParams } from "expo-router";
import { DailyLog, RecipeDetails } from "@/components";
export default function RecipeRoute() {
  const { id, slot, portion } = useLocalSearchParams<{ id: string; slot?: string; portion?: string }>();
  return (
    <DailyLog>
      <RecipeDetails id={id} slot={slot} portion={Number(portion)} />
    </DailyLog>
  );
}
