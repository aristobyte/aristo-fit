import { AchievementsSection, ProfilePlan, UserWidget, ScreenBody, KitchenSection } from "@/components";

export const UserScreen = () => (
  <ScreenBody>
    <UserWidget />
    <ProfilePlan />
    <KitchenSection />
    <AchievementsSection preview />
  </ScreenBody>
);
