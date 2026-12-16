import { useState } from "react";
import { Image, View } from "react-native";

import { Utils } from "@/config";
import { useContent, useUserData } from "@/hooks";

import { Box } from "../Box";
import { Button, CustomInput, CustomText, Section } from "../ui";
import { styles } from "./styles";

export function UserWidget() {
  const { common, profile } = useContent();
  const { userData, ready, error, reload, updateDisplayName } = useUserData();
  const [draft, setDraft] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function save() {
    if (draft === undefined || saving) return;
    if (!draft.trim()) {
      setSaveError(profile.invalidName);
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      await updateDisplayName(draft.trim());
      setDraft(undefined);
    } catch {
      setSaveError(profile.saveError);
    } finally {
      setSaving(false);
    }
  }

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
            <CustomText accessibilityRole="alert">
              {profile.loadError}
            </CustomText>
            <Button appearance="outline" onPress={reload}>
              {common.retry}
            </Button>
          </>
        )}

        {ready && draft === undefined && (
          <Button
            appearance="outline"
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
              maxLength={60}
              editable={!saving}
            />
            {saveError !== "" && (
              <CustomText accessibilityRole="alert">{saveError}</CustomText>
            )}
            <View style={styles.actions}>
              <Button
                appearance="dark"
                disabled={saving}
                onPress={() => {
                  setDraft(undefined);
                  setSaveError("");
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
}
