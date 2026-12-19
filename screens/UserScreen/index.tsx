import {
  AchievementsSection,
  ProfilePlan,
  UserWidget,
  ScreenBody,
  KitchenSection,
  Measurements,
  Answers,
} from "@/components";

export const UserScreen = () => (
  <ScreenBody>
    <UserWidget />
    <KitchenSection />
    <ProfilePlan />
    <Measurements />
    <AchievementsSection preview />
    <Answers />
  </ScreenBody>
);
