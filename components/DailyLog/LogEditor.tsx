import { useRef, useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, View } from "react-native";

import { Button, Card, CustomInput, CustomText } from "../ui";
import type { LogEntry } from "./logStorage";
import { titles, type Editor } from "./model";
import { styles } from "./styles";

type Props = {
  editor: Editor;
  close: () => void;
  save: (entry: Omit<LogEntry, "id">, id?: number) => Promise<void>;
  remove: (id: number) => Promise<void>;
};

export function LogEditor({ editor, close, save, remove }: Props) {
  const initial = editor.entry ?? editor.defaults;
  const [name, setName] = useState(initial?.name ?? "");
  const [value, setValue] = useState(initial ? String(initial.value) : "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const removableId = editor.named ? editor.entry?.id : undefined;
  const isWeight = editor.kind === "weight";
  const label = isWeight ? "Weight (kg)"
    : editor.kind === "water" ? "Daily water total (mL)"
      : editor.kind === "exercise" ? "Calories burned (kcal)" : "Calories (kcal)";

  function cancel() {
    if (!pending.current) close();
  }

  async function submit(action: () => Promise<void>, errorMessage: string) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
      close();
    } catch {
      setError(errorMessage);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function saveEntry() {
    const raw = value.trim().replace(",", ".");
    const amount = Number(raw);
    const valid = isWeight
      ? /^\d+(?:\.\d{1,2})?$/.test(raw) && Number.isFinite(amount)
      : /^\d+$/.test(raw) && Number.isSafeInteger(amount);
    const positive = isWeight || editor.kind === "budget";

    if (editor.named && !name.trim()) {
      setError("Enter a name.");
      return;
    }
    if (!valid || (positive && amount <= 0)) {
      setError(isWeight
        ? "Enter a weight greater than zero, with up to two decimal places."
        : positive ? "Enter a whole number greater than zero." : "Enter zero or a positive whole number.");
      return;
    }

    void submit(() => save({
      kind: editor.kind,
      name: editor.named ? name.trim() : null,
      value: amount,
    }, editor.entry?.id), "Could not save this entry. Try again.");
  }

  function confirmRemoval(id: number) {
    Alert.alert("Remove entry?", "This will update today’s totals.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove", style: "destructive",
        onPress: () => void submit(() => remove(id), "Could not remove this entry. Try again."),
      },
    ]);
  }

  return (
    <Modal transparent animationType="fade" onRequestClose={cancel}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
          <View accessibilityViewIsModal>
            <Card>
              <CustomText accessibilityRole="header" style={styles.cardTitle}>{titles[editor.kind]}</CustomText>
              {editor.named && (
                <View style={styles.field}>
                  <CustomText style={styles.detail}>Name</CustomText>
                  <CustomInput accessibilityLabel="Name" value={name}
                    onChangeText={setName} maxLength={100} editable={!busy} />
                </View>
              )}
              <View style={styles.field}>
                <CustomText style={styles.detail}>{label}</CustomText>
                <CustomInput accessibilityLabel={label} value={value}
                  onChangeText={setValue} maxLength={10} editable={!busy}
                  keyboardType={isWeight ? "decimal-pad" : "number-pad"} />
              </View>
              {error !== "" && <CustomText accessibilityRole="alert" style={styles.detail}>{error}</CustomText>}
              <View style={styles.row}>
                <Button appearance="dark" disabled={busy} onPress={cancel}>Cancel</Button>
                <Button disabled={busy} onPress={saveEntry}>{busy ? "Working…" : "Save"}</Button>
              </View>
              {removableId !== undefined && !busy && (
                <Button appearance="outline" pressableStyle={styles.action}
                  onPress={() => confirmRemoval(removableId)}>
                  Remove entry
                </Button>
              )}
            </Card>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
