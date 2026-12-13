import { useRouter } from "expo-router";

import { useUserData } from "@/context";

import { Button, Card, CustomText, Section } from "../ui";

export function SettingsPanel() {
  const router = useRouter();
  const { userData } = useUserData();

  return (
    <>
      <Section title="Personalise">
        <Card>
          <CustomText>{userData.displayName ? `Profile · ${userData.displayName}` : "Profile"}</CustomText>
          <Button appearance="outline" onPress={() => router.push("/user")}>Open profile</Button>
        </Card>
        <Card>
          <CustomText>Daily calorie target</CustomText>
          <Button appearance="outline" onPress={() => router.navigate("/goals")}>Open goals</Button>
        </Card>
      </Section>
      <Section title="Data and units">
        <Card>
          <CustomText>Your log and profile are stored on this device.</CustomText>
          <CustomText>Weight uses kg, water uses mL, and energy uses kcal.</CustomText>
        </Card>
      </Section>
    </>
  );
}
