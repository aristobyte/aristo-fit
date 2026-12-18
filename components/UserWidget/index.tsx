import { useState } from "react";
import { Image, View } from "react-native";

import { Constants, Utils } from "@/services";
import { useContent, useUserData } from "@/hooks";

import { Box } from "../Box";
import { Button, CustomInput, CustomText, Section } from "../ui";
import { useStyles } from "./styles";

export const UserWidget = () => {
  const styles = useStyles();
  const { common, profile } = useContent();
  const { userData, ready, error, reload, updateDisplayName } = useUserData();
  const [draft, setDraft] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<"invalidName" | "saveError">();

  const save = async () => {
    if (draft === undefined || saving) return;
    if (!draft.trim()) {
      setSaveError("invalidName");
      return;
    }
    setSaving(true);
    setSaveError(undefined);
    try {
      await updateDisplayName(draft.trim());
      setDraft(undefined);
    } catch {
      setSaveError("saveError");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Section title={profile.title}>
      <Box>
        <View style={styles.identity}>
          <Image style={styles.avatar} source={Utils.getImage("user")} />
          <View style={styles.identityText}>
            <CustomText style={styles.title}>
              {ready ? userData.displayName || profile.untitled : profile.title}
            </CustomText>
            <CustomText style={styles.detail}>{profile.local}</CustomText>
          </View>
        </View>

        {error && (
          <>
            <CustomText accessibilityRole="alert">{profile.loadError}</CustomText>
            <Button onPress={reload}>{common.retry}</Button>
          </>
        )}

        {ready && draft === undefined && (
          <Button
            appearance="secondary"
            pressableStyle={styles.edit}
            onPress={() => setDraft(userData.displayName)}
          >
            {profile.edit}
          </Button>
        )}

        {ready && draft !== undefined && (
          <>
            <CustomText>{profile.displayName}</CustomText>
            <CustomInput
              accessibilityLabel={profile.displayName}
              value={draft}
              onChangeText={setDraft}
              maxLength={Constants.DISPLAY_NAME_MAX_LENGTH}
              editable={!saving}
            />
            {saveError && <CustomText accessibilityRole="alert">{profile[saveError]}</CustomText>}
            <View style={styles.actions}>
              <Button
                appearance="quiet"
                disabled={saving}
                onPress={() => {
                  setDraft(undefined);
                  setSaveError(undefined);
                }}
              >
                {common.cancel}
              </Button>
              <Button disabled={saving} onPress={() => void save()}>
                {saving ? profile.saving : profile.save}
              </Button>
            </View>
          </>
        )}
      </Box>
    </Section>
  );
};
