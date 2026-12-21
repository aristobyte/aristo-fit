import { RecipeBrowser, RecentFoodsSection, DailyLog } from "@/components";

export const DiscoverScreen = ({ initialType }: { initialType?: string } = {}) => {
  return (
    <DailyLog tabbed>
      <RecipeBrowser initialType={initialType} />
      <RecentFoodsSection />
    </DailyLog>
  );
};
