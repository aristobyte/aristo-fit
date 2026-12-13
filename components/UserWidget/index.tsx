import { useState } from "react";
import { Image, View } from "react-native";

import { getImage } from "@/config";
import { useUserData } from "@/context";

import { Button, Card, CustomInput, CustomText, Section } from "../ui";
import { styles } from "./styles";

export const UserWidget = () => {
  const { userData, ready, error, reload, updateDisplayName } = useUserData();
  const [draft, setDraft] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function save() {
    if (draft === undefined || saving) return;
    if (!draft.trim()) {
      setSaveError("Enter a display name.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      await updateDisplayName(draft.trim());
      setDraft(undefined);
    } catch {
      setSaveError("Could not save your profile. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Section title="Profile">
      <Card>
        <View style={styles.identity}>
          <Image style={styles.avatar} source={getImage("user")} />
          <View style={styles.identityText}>
            <CustomText style={styles.title}>
              {ready ? userData.displayName || "Your profile" : "Profile"}
            </CustomText>
            <CustomText style={styles.detail}>Stored on this device</CustomText>
          </View>
        </View>

        {error && (
          <>
            <CustomText accessibilityRole="alert">Could not load your profile.</CustomText>
            <Button appearance="outline" onPress={reload}>Try again</Button>
          </>
        )}

        {ready && draft === undefined && (
          <Button appearance="outline" onPress={() => setDraft(userData.displayName)}>Edit profile</Button>
        )}

        {ready && draft !== undefined && (
          <>
            <CustomText>Display name</CustomText>
            <CustomInput accessibilityLabel="Display name" value={draft} onChangeText={setDraft}
              maxLength={60} editable={!saving} />
            {saveError !== "" && <CustomText accessibilityRole="alert">{saveError}</CustomText>}
            <View style={styles.actions}>
              <Button appearance="dark" disabled={saving} onPress={() => {
                setDraft(undefined);
                setSaveError("");
              }}>Cancel</Button>
              <Button disabled={saving} onPress={() => void save()}>{saving ? "Saving…" : "Save name"}</Button>
            </View>
          </>
        )}
      </Card>
    </Section>
  );
};
