import { SessionFields } from "./SessionFields";
import { Spinner } from "../ui/Spinner";
import { TypeFilter } from "../ui/TypeFilter";
import { ExercisePicker } from "./ExercisePicker";
import { Icons } from "@/icons";
import { Constants, Utils } from "@/services";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { View } from "react-native";

import { useCalendar } from "@/context";
import { useTheme, useContent, useConfig, type useLogEditor } from "@/hooks";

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
  const { logMeals, nutrientKeys, nutrientColors } = useConfig();
  const { colors } = useTheme();
  const { training, diary, picker, log, common, nutrition } = useContent();
  const content = log.editor;
  const { date } = useCalendar();
  const day = date && diary.full(date);
  const { tone } = form.style;
  const locked = form.busy || form.stored || form.logged;
  const ValueIcon = form.kind === "water" ? Icons.Drop : form.isWeight ? Icons.Scale : Icons.Fire;
  const field = {
    borderWidth: 1,
    borderColor: Utils.mix(colors.surface, colors[tone], 0.35),
    backgroundColor: Utils.mix(colors.surface, colors[tone], 0.06),
  };

  return (
    <Box>
      {form.create &&
        (form.food ? (
          <>
            <CustomText style={styles.detail}>{picker.mealType}</CustomText>
            <View style={[styles.row, { justifyContent: "flex-start" }]}>
              {logMeals.map((slot) => (
                <Button
                  key={slot}
                  disabled={locked}
                  selected={form.kind === slot}
                  tone={tone}
                  appearance={form.kind === slot ? "solid" : "secondary"}
                  onPress={() => form.setMeal(slot)}
                >
                  {log.kinds[slot]}
                </Button>
              ))}
            </View>
          </>
        ) : (
          <>
            <CustomText style={styles.detail}>{picker.type}</CustomText>
            <TypeFilter
              wrap
              options={{ general: picker.general, ...training.groups }}
              value={form.group}
              onChange={form.setGroup}
              disabled={locked}
            />
            <CustomText style={styles.detail}>{picker.equipment}</CustomText>
            <TypeFilter
              wrap
              tone="violet"
              options={{ none: picker.none, ...training.equipment }}
              value={form.equipment ?? "none"}
              onChange={(key) => form.setEquipment(key === "none" ? undefined : key)}
              disabled={locked}
            />
          </>
        ))}
      {form.named && (
        <View style={styles.field}>
          <CustomText style={styles.detail}>{content.name}</CustomText>
          <CustomInput
            as={BottomSheetTextInput}
            accessibilityLabel={content.name}
            value={form.name}
            onChangeText={form.setName}
            maxLength={Constants.LOG_NAME_MAX_LENGTH}
            editable={!locked}
          />
        </View>
      )}
      {form.kind === "exercise" && <SessionFields form={form} locked={locked} />}
      <View style={styles.field}>
        <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
          <ValueIcon size={17} color={colors[tone]} />
          <CustomText style={{ color: colors[tone] }}>{form.label}</CustomText>
        </View>
        <CustomInput
          as={BottomSheetTextInput}
          style={field}
          placeholder={
            form.kind === "exercise" ? (form.suggested ?? training.optionalEnergy) : undefined
          }
          accessibilityLabel={form.label}
          value={form.value}
          onChangeText={form.setValue}
          maxLength={Constants.LOG_VALUE_MAX_LENGTH}
          editable={!locked}
          keyboardType={form.decimal ? "decimal-pad" : "number-pad"}
        />
      </View>
      {form.kind === "budget" && <CustomText style={styles.detail}>{diary.carry}</CustomText>}
      {form.food && (
        <View style={styles.row}>
          {nutrientKeys.map((key) => (
            <View key={key} style={{ width: "48%", gap: 6 }}>
              <CustomText style={[styles.detail, { color: colors[nutrientColors[key]] }]}>
                {nutrition.input(nutrition.nutrients[key], form.unit(key))}
              </CustomText>
              <CustomInput
                as={BottomSheetTextInput}
                keyboardType="decimal-pad"
                accessibilityLabel={nutrition.input(nutrition.nutrients[key], form.unit(key))}
                style={{ backgroundColor: Utils.mix(colors.surface, colors[nutrientColors[key]], 0.08) }}
                placeholder={nutrition.optional}
                value={form.grams[key]}
                editable={!locked}
                maxLength={Constants.NUTRIENT_MAX_LENGTH}
                onChangeText={(value) => form.setGrams((old) => ({ ...old, [key]: value }))}
              />
            </View>
          ))}
        </View>
      )}
      {form.create ? (
        <View style={styles.field}>
          <CustomText style={styles.detail}>
            {form.food ? training.ingredients : training.routine}
          </CustomText>
          <CustomInput
            as={BottomSheetTextInput}
            multiline
            maxLength={Constants.NOTES_MAX_LENGTH}
            editable={!locked}
            style={{ minHeight: 80, textAlignVertical: "top" }}
            value={form.notes}
            onChangeText={form.setNotes}
            accessibilityLabel={training.notes}
            placeholder={training.notes}
          />
          {!locked && !form.food && <ExercisePicker notes={form.notes} onChange={form.setNotes} />}
        </View>
      ) : form.notes ? (
        <CustomText>{form.notes}</CustomText>
      ) : null}
      {form.kind === "water" && (
        <View style={styles.row}>
          {[250, 500, 750].map((ml) => (
            <Button
              key={ml}
              tone={tone}
              appearance="secondary"
              disabled={form.busy}
              onPress={() => form.addWater(ml)}
            >
              {training.addWater(ml)}
            </Button>
          ))}
        </View>
      )}
      {form.busy && <Spinner />}
      {form.error !== "" && (
        <CustomText style={{ color: colors.crimson }} accessibilityRole="alert">
          {form.error}
        </CustomText>
      )}
      {form.create ? (
        <>
          <Button
            icon={form.stored ? "Check" : "Heart"}
            tone={tone}
            disabled={form.busy || form.stored}
            onPress={() => form.saveEntry(dismiss)}
          >
            {form.stored ? training.stored : training.save}
          </Button>
          <Button
            icon={form.logged ? "Check" : "CalendarCheck"}
            tone={tone}
            appearance="secondary"
            disabled={form.busy || form.logged}
            onPress={() => form.saveEntry(dismiss, true)}
          >
            {form.logged
              ? day
                ? diary.loggedOn(day)
                : training.logged
              : day
                ? diary.log(day)
                : training.log}
          </Button>
          <Button appearance="quiet" disabled={form.busy} onPress={dismiss}>
            {form.logged || form.stored ? training.done : common.cancel}
          </Button>
        </>
      ) : (
        <View style={styles.actions}>
          <Button appearance="quiet" disabled={form.busy} onPress={dismiss}>
            {common.cancel}
          </Button>
          <Button
            icon="Check"
            tone={tone}
            pressableStyle={styles.confirm}
            disabled={form.busy}
            onPress={() => form.saveEntry(dismiss)}
          >
            {form.busy ? content.working : common.save}
          </Button>
        </View>
      )}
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
      {form.busy && <Spinner />}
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
