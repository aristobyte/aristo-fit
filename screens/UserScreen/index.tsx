import { AchievementsSection, ProfilePlan, UserWidget, ScreenBody, KitchenSection } from "@/components";

export const UserScreen = () => (
  <ScreenBody>
    <UserWidget />
    <AchievementsSection preview />
    <KitchenSection />
    <ProfilePlan />
  </ScreenBody>
);
