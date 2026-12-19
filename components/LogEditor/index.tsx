import { Constants } from "@/services";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { View } from "react-native";

import { useContent, useConfig, type useLogEditor } from "@/hooks";

import { Box } from "../Box";
import { Button } from "../ui/Button";
import { CustomInput, CustomText } from "../ui/Primitives";
import { useStyles } from "./styles";

type FormProps = {
  form: ReturnType<typeof useLogEditor>;
  dismiss: () => void;
  confirmRemoval: () => void;
};

export const LogEntryForm = ({ form, dismiss, confirmRemoval }: FormProps) => {
  const styles = useStyles();
  const { nutrientKeys } = useConfig();
  const {
    common,
    nutrition,
    log: { editor: content },
  } = useContent();
  return (
    <Box>
      {form.named && (
        <View style={styles.field}>
          <CustomText style={styles.detail}>{content.name}</CustomText>
          <CustomInput
            as={BottomSheetTextInput}
            accessibilityLabel={content.name}
            value={form.name}
            onChangeText={form.setName}
            maxLength={Constants.LOG_NAME_MAX_LENGTH}
            editable={!form.busy}
          />
        </View>
      )}
      <View style={styles.field}>
        <CustomText style={styles.detail}>{form.label}</CustomText>
        <CustomInput
          as={BottomSheetTextInput}
          accessibilityLabel={form.label}
          value={form.value}
          onChangeText={form.setValue}
          maxLength={Constants.LOG_VALUE_MAX_LENGTH}
          editable={!form.busy}
          keyboardType={form.isWeight ? "decimal-pad" : "number-pad"}
        />
      </View>
      {form.food && (
        <View style={styles.row}>
          {nutrientKeys.map((key) => (
            <View key={key} style={{ width: "48%", gap: 6 }}>
              <CustomText style={styles.detail}>{nutrition.input(nutrition.nutrients[key])}</CustomText>
              <CustomInput
                as={BottomSheetTextInput}
                keyboardType="decimal-pad"
                accessibilityLabel={nutrition.input(nutrition.nutrients[key])}
                placeholder={nutrition.optional}
                value={form.grams[key]}
                editable={!form.busy}
                maxLength={Constants.NUTRIENT_MAX_LENGTH}
                onChangeText={(value) => form.setGrams((old) => ({ ...old, [key]: value }))}
              />
            </View>
          ))}
        </View>
      )}
      {form.error !== "" && <CustomText accessibilityRole="alert">{form.error}</CustomText>}
      <View style={styles.actions}>
        <Button appearance="quiet" disabled={form.busy} onPress={dismiss}>
          {common.cancel}
        </Button>
        <Button
          pressableStyle={styles.confirm}
          disabled={form.busy}
          onPress={() => form.saveEntry(dismiss)}
        >
          {form.busy ? content.working : common.save}
        </Button>
      </View>
      {form.canRemove && (
        <Button appearance="danger" disabled={form.busy} onPress={confirmRemoval}>
          {content.removeEntry}
        </Button>
      )}
    </Box>
  );
};

export const RemoveEntryPanel = ({
  form,
  dismiss,
  cancel,
}: {
  form: ReturnType<typeof useLogEditor>;
  dismiss: () => void;
  cancel: () => void;
}) => {
  const styles = useStyles();
  const {
    log: { editor: content },
  } = useContent();
  return (
    <Box>
      <CustomText>{form.entryName}</CustomText>
      <CustomText style={styles.detail}>{content.removeDetail}</CustomText>
      {form.error !== "" && <CustomText accessibilityRole="alert">{form.error}</CustomText>}
      <View style={styles.actions}>
        <Button appearance="quiet" disabled={form.busy} onPress={cancel}>
          {content.keepEntry}
        </Button>
        <Button
          pressableStyle={styles.confirm}
          disabled={form.busy}
          appearance="danger"
          onPress={() => form.removeEntry(dismiss)}
        >
          {form.busy ? content.removing : content.remove}
        </Button>
      </View>
    </Box>
  );
};
