import { useRouter } from "expo-router";
import { useContent, useUserData } from "@/hooks";

import { Box } from "../Box";
import { Button, CustomText, Section } from "../ui";

export function SettingsPanel() {
  const { settings, profile, log } = useContent();
  const router = useRouter();
  const { userData } = useUserData();

  return (
    <>
      <Section title={settings.personalise}>
        <Box>
          <CustomText>
            {userData.displayName
              ? settings.profileDisplay(userData.displayName)
              : profile.title}
          </CustomText>
          <Button appearance="outline" onPress={() => router.push("/user")}>
            {settings.openProfile}
          </Button>
        </Box>
        <Box>
          <CustomText>{log.kinds.budget}</CustomText>
          <Button
            appearance="outline"
            onPress={() => router.navigate("/goals")}
          >
            {settings.openGoals}
          </Button>
        </Box>
      </Section>
      <Section title={settings.dataAndUnits}>
        <Box>
          <CustomText>
            {settings.storedLocally}
          </CustomText>
          <CustomText>
            {settings.units}
          </CustomText>
        </Box>
      </Section>
    </>
  );
}
