import { ProfilePlan } from "../../components/Nutrition/ProfilePlan";
import { UserWidget } from "@/components";
import { ScreenBody } from "@/components/ui";

export function UserScreen() {
  return (
    <ScreenBody>
      <UserWidget />
      <ProfilePlan />
    </ScreenBody>
  );
}
