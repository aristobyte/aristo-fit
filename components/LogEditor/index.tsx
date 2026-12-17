import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { nutrients, nutrientKeys } from "../../models/logEntry";
import { View } from "react-native";

import { useContent, type useLogEditor } from "@/hooks";

import { Box } from "../Box";
import { Button } from "../ui/Button";
import { CustomInput, CustomText } from "../ui/Primitives";
import { styles } from "./styles";

type FormProps = {
  form: ReturnType<typeof useLogEditor>;
  dismiss: () => void;
  confirmRemoval: () => void;
};

export function LogEntryForm({ form, dismiss, confirmRemoval }: FormProps) {
  const { common, log: { editor: content } } = useContent();
  return (
    <Box>
      {form.named && (
        <View style={styles.field}>
          <CustomText style={styles.detail}>{content.name}</CustomText>
          <CustomInput as={BottomSheetTextInput} accessibilityLabel={content.name} value={form.name}
            onChangeText={form.setName} maxLength={100} editable={!form.busy} />
        </View>
      )}
      <View style={styles.field}>
        <CustomText style={styles.detail}>{form.label}</CustomText>
        <CustomInput as={BottomSheetTextInput} accessibilityLabel={form.label} value={form.value}
          onChangeText={form.setValue} maxLength={10} editable={!form.busy}
          keyboardType={form.isWeight ? "decimal-pad" : "number-pad"} />
      </View>
      {form.food && (
        <View style={styles.row}>
          {nutrientKeys.map(key => (
            <View key={key} style={{ width: "48%", gap: 6 }}>
              <CustomText style={styles.detail}>{nutrients[key]} (g)</CustomText>
              <CustomInput as={BottomSheetTextInput} keyboardType="decimal-pad"
                accessibilityLabel={nutrients[key] + " (g)"} placeholder="Optional"
                value={form.grams[key]} editable={!form.busy} maxLength={7}
                onChangeText={value => form.setGrams(old => ({ ...old, [key]: value }))} />
            </View>
          ))}
        </View>
      )}
      {form.error !== "" && <CustomText accessibilityRole="alert">{form.error}</CustomText>}
      <View style={styles.row}>
        <Button appearance="dark" disabled={form.busy} onPress={dismiss}>{common.cancel}</Button>
        <Button disabled={form.busy} onPress={() => form.saveEntry(dismiss)}>
          {form.busy ? content.working : common.save}
        </Button>
      </View>
      {form.canRemove && (
        <Button appearance="outline" disabled={form.busy} pressableStyle={styles.action}
          onPress={confirmRemoval}>
          {content.removeEntry}
        </Button>
      )}
    </Box>
  );
}

export function RemoveEntryPanel({ form, dismiss, cancel }: {
  form: ReturnType<typeof useLogEditor>;
  dismiss: () => void;
  cancel: () => void;
}) {
  const { log: { editor: content } } = useContent();
  return (
    <Box>
      <CustomText>{content.removeDetail}</CustomText>
      {form.error !== "" && <CustomText accessibilityRole="alert">{form.error}</CustomText>}
      <View style={styles.row}>
        <Button appearance="dark" disabled={form.busy} onPress={cancel}>{content.keepEntry}</Button>
        <Button disabled={form.busy} onPress={() => form.removeEntry(dismiss)}>
          {form.busy ? content.removing : content.remove}
        </Button>
      </View>
    </Box>
  );
}
