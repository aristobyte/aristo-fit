import { useLocalSearchParams } from "expo-router";
import { DailyLog, RecipeDetails } from "@/components";
export default function RecipeRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <DailyLog>
      <RecipeDetails id={id} />
    </DailyLog>
  );
}
