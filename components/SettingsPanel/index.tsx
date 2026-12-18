import { useRouter } from "expo-router";
import { useContent, useUserData } from "@/hooks";

import { ThemePicker } from "./ThemePicker";
import { Box } from "../Box";
import { ActionRow, CustomText, Section } from "../ui";

export const SettingsPanel = () => {
  const { settings, profile, log } = useContent();
  const router = useRouter();
  const { userData } = useUserData();

  return (
    <>
      <Section title={settings.personalise}>
        <Box>
          <ActionRow
            label={settings.openProfile}
            detail={userData.displayName ? settings.profileDisplay(userData.displayName) : profile.title}
            onPress={() => router.push("/user")}
          />
          <ActionRow
            divider
            label={settings.openGoals}
            detail={log.kinds.budget}
            onPress={() => router.navigate("/goals")}
          />
        </Box>
      </Section>
      <ThemePicker />
      <Section title={settings.dataAndUnits}>
        <Box>
          <CustomText>{settings.storedLocally}</CustomText>
          <CustomText>{settings.units}</CustomText>
        </Box>
      </Section>
    </>
  );
};
