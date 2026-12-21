import { View } from "react-native";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { useContent, useTheme, type useLogEditor } from "@/hooks";
import { PlanningService } from "@/services";
import { CustomInput, CustomText, TypeFilter } from "../ui";
export const SessionFields = ({
  form,
  locked,
}: {
  form: ReturnType<typeof useLogEditor>;
  locked: boolean;
}) => {
  const { planner: t, units } = useContent();
  const { colors } = useTheme();
  const { session: s, setSession } = form;
  const minutes = Number(s.minutes.replace(",", "."));
  const distance = Number(s.distance.replace(",", "."));
  const volume = +s.sets * +s.reps * Number(s.load.replace(",", "."));
  const fields =
    s.mode === "cardio"
      ? (["minutes", "distance"] as const)
      : s.mode === "stretch"
        ? (["minutes"] as const)
        : s.mode === "body"
          ? (["sets", "reps", "minutes"] as const)
          : (["sets", "reps", "load", "minutes"] as const);
  return (
    <>
      <TypeFilter
        wrap
        options={t.modes}
        tone="violet"
        value={s.mode}
        disabled={locked}
        onChange={(mode) => {
          if (mode !== s.mode)
            setSession({
              ...PlanningService.session(),
              mode,
              minutes: mode === "cardio" ? "20" : mode === "stretch" ? "2" : "",
            });
        }}
      />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9 }}>
        {fields.map((key) => (
          <View key={key} style={{ width: "47%", gap: 5 }}>
            <CustomText style={{ fontSize: 14, color: colors.secondaryText }}>
              {t.fields[key]}
            </CustomText>
            <CustomInput
              as={BottomSheetTextInput}
              maxLength={6}
              editable={!locked}
              keyboardType={key === "sets" || key === "reps" ? "number-pad" : "decimal-pad"}
              accessibilityLabel={t.fields[key]}
              value={s[key]}
              onChangeText={(value) => setSession((old) => ({ ...old, [key]: value }))}
            />
          </View>
        ))}
      </View>
      {s.mode === "cardio" && minutes > 0 && distance > 0 && (
        <CustomText style={{ color: colors.violet }}>{t.speed((distance * 60) / minutes)}</CustomText>
      )}
      {s.mode === "lift" && volume > 0 && (
        <CustomText style={{ color: colors.violet }}>
          {s.sets} × {s.reps} × {s.load} {units.kilograms} · {t.volume(Number(volume.toFixed(2)))}
        </CustomText>
      )}
      <CustomText style={{ color: colors.secondaryText, fontSize: 13 }}>
        {form.weight ? t.burn : t.weight} {!form.timed && t.tempo}{" "}
        {s.mode === "lift" && form.weight ? t.loadHint : null}
      </CustomText>
    </>
  );
};
