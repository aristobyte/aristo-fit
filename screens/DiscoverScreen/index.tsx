import { RecipeBrowser } from "../../components/Nutrition/RecipeBrowser";
import { RecentFoodsSection, DailyLog } from "@/components";

export function DiscoverScreen() {
  return (
    <DailyLog>
      <RecipeBrowser />
      <RecentFoodsSection />
    </DailyLog>
  );
}
