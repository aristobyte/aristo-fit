import { router } from "expo-router";
import { Image, View } from "react-native";
import { Utils } from "@/services";
import { Icons } from "@/icons";
import { useContent, useUserData, useTheme } from "@/hooks";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText, Section, Spinner } from "../ui";
import { useStyles } from "./styles";
export const UserWidget = () => {
  const styles = useStyles();
  const { colors } = useTheme();
  const { common, profile } = useContent();
  const { userData, ready, error, reload } = useUserData();
  return (
    <Section title={profile.title}>
      {error ? (
        <Box>
          <CustomText accessibilityRole="alert">{profile.loadError}</CustomText>
          <Button onPress={reload}>{common.retry}</Button>
        </Box>
      ) : !ready ? (
        <Spinner />
      ) : (
        <CustomPressable accessibilityLabel={profile.edit} onPress={() => router.push("/user/edit")}>
          <Box style={styles.identity}>
            <Image style={styles.avatar} source={Utils.getImage("user")} />
            <View style={styles.identityText}>
              <CustomText style={styles.title}>{userData.displayName || profile.untitled}</CustomText>
              <CustomText style={styles.detail}>{profile.edit}</CustomText>
            </View>
            <Icons.ArrowRight color={colors.secondaryText} size={20} />
          </Box>
        </CustomPressable>
      )}
    </Section>
  );
};
