import { AchievementsSection, ProfilePlan, UserWidget, ScreenBody, KitchenSection } from "@/components";

export const UserScreen = () => (
  <ScreenBody>
    <UserWidget />
    <KitchenSection />
    <ProfilePlan />
    <AchievementsSection preview />
  </ScreenBody>
);
