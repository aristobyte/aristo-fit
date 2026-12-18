import { RecipeBrowser, RecentFoodsSection, DailyLog } from "@/components";

export const DiscoverScreen = () => {
  return (
    <DailyLog>
      <RecipeBrowser />
      <RecentFoodsSection />
    </DailyLog>
  );
};
