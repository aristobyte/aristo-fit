import { useLocalSearchParams } from "expo-router";
import { DailyLog, RecipeDetails } from "@/components";
export default function RecipeRoute() {
  const { id, slot } = useLocalSearchParams<{ id: string; slot?: string }>();
  return (
    <DailyLog>
      <RecipeDetails id={id} slot={slot} />
    </DailyLog>
  );
}
