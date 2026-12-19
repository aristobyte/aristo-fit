import { FilterResults } from "./ui/Motion";
import { EmptyState } from "./EmptyState";
import { useState } from "react";
import { Alert, View } from "react-native";
import { usePreferences } from "@/context";
import { useTheme, useConfig, useContent, useLogView } from "@/hooks";
import { Icons } from "@/icons";
import type { Template } from "@/types";
import { Box } from "./Box";
import { Button, CustomText, Section, ActionRow, TypeFilter } from "./ui";

export const OriginLabel = ({ personal = false }: { personal?: boolean }) => {
  const { colors } = useTheme();
  const { training } = useContent();
  const Icon = personal ? Icons.User : Icons.Crown;
  const color = personal ? colors.mint : colors.gold;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
      <Icon size={15} color={color} />
      <CustomText style={{ color, fontSize: 13, flexShrink: 1, fontWeight: "600" }}>
        {personal ? training.personal : training.exclusive}
      </CustomText>
    </View>
  );
};

export const Templates = ({ items }: { items: Template[] }) => {
  const { options, update, saving, error } = usePreferences();
  const { training, library, log, extras, common, picker } = useContent();
  const { colors } = useTheme();
  const { entryStyles } = useConfig();
  const { openEditor } = useLogView();
  return (
    <>
      {items.map(({ key, name, kind, notes, group, equipment, ...values }) => {
        const { icon, tone } = entryStyles[kind];
        const Icon = Icons[icon];
        return (
          <Box key={key}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Icon size={27} color={colors[tone]} />
              <View style={{ flex: 1, gap: 3 }}>
                <OriginLabel personal />
                <CustomText style={{ fontWeight: "600", fontSize: 18 }}>{name}</CustomText>
                <CustomText style={{ color: colors.secondaryText }}>
                  {kind === "exercise"
                    ? [
                        group && group !== "general" ? training.groups[group] : picker.general,
                        equipment && training.equipment[equipment],
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : log.kinds[kind]}{" "}
                  · {log.number(values.value)} {training.kcal}
                </CustomText>
              </View>
              <Button
                appearance="danger"
                accessibilityLabel={training.remove + " " + name}
                disabled={saving}
                onPress={() =>
                  Alert.alert(training.remove, name, [
                    { text: common.cancel, style: "cancel" },
                    {
                      text: training.remove,
                      style: "destructive",
                      onPress: () => {
                        void update({ templates: options.templates.filter((t) => t.key !== key) });
                      },
                    },
                  ])
                }
              />
            </View>
            {!!notes && <CustomText>{notes}</CustomText>}
            <Button
              icon="CirclePlus"
              tone={tone}
              appearance="secondary"
              onPress={() => openEditor({ kind, named: true, defaults: { name, ...values }, notes })}
            >
              {kind === "exercise" ? training.logWorkout : library.log}
            </Button>
          </Box>
        );
      })}
      {error && items.length > 0 && <CustomText accessibilityRole="alert">{extras.error}</CustomText>}
    </>
  );
};

export const CreateWorkout = () => {
  const { training } = useContent();
  const { openEditor } = useLogView();
  return (
    <Box>
      <ActionRow
        add
        label={training.createWorkout}
        icon="Dumbbell"
        onPress={() => openEditor({ kind: "exercise", named: true, create: true })}
      />
    </Box>
  );
};

export const MyTemplates = () => {
  const { options } = usePreferences();
  const { training, diary, log, picker } = useContent();
  const { logMeals } = useConfig();
  const [type, choose] = useState("all");
  const [group, pick] = useState("all");
  const items = options.templates.filter(
    (item) =>
      type === "all" ||
      (item.kind === type &&
        (type !== "exercise" || group === "all" || (item.group ?? "general") === group)),
  );
  return (
    <Section title={training.personal}>
      {!!options.templates.length && (
        <TypeFilter
          options={{
            all: training.all,
            exercise: log.kinds.exercise,
            ...Object.fromEntries(logMeals.map((slot) => [slot, log.kinds[slot]])),
          }}
          value={type}
          onChange={choose}
        />
      )}
      {type === "exercise" && (
        <TypeFilter
          tone="violet"
          options={{ all: training.all, general: picker.general, ...training.groups }}
          value={group}
          onChange={pick}
        />
      )}
      <FilterResults criteria={[type, group]}>
        {items.length ? (
          <Templates items={items} />
        ) : options.templates.length ? (
          <EmptyState
            scene="search"
            title={diary.search}
            action={{
              label: diary.reset,
              onPress: () => {
                choose("all");
                pick("all");
              },
            }}
          />
        ) : (
          <EmptyState scene="create" title={diary.personal} detail={training.hint} />
        )}
      </FilterResults>
    </Section>
  );
};
