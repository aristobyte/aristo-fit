import { useContent, useLogView, useRecentFoods } from "@/hooks";

import { Utils } from "@/config";
import { Box } from "../Box";
import {
  BudgetCard,
  EntryCard,
  MeasurementCard,
  RecentFoodCard,
} from "../LogCards";
import { Button, CustomText, Section } from "../ui";
import { styles } from "./styles";

export function BudgetSection({
  heading = "budget",
}: {
  heading?: "budget" | "today" | "goal";
}) {
  const { log } = useContent();
  const { date, entries, openEditor } = useLogView();
  return (
    <Section title={log.sections[heading]}>
      <CustomText style={styles.date}>{log.date(date)}</CustomText>
      <BudgetCard entries={entries} onEdit={openEditor} />
    </Section>
  );
}

export function MeasurementsSection() {
  const { log } = useContent();
  const { entries, openEditor } = useLogView();
  return (
    <Section title={log.sections.measurements}>
      <MeasurementCard
        kind="weight"
        entry={entries.find(({ kind }) => kind === "weight")}
        onEdit={openEditor}
      />
      <MeasurementCard
        kind="water"
        entry={entries.find(({ kind }) => kind === "water")}
        onEdit={openEditor}
      />
    </Section>
  );
}

export function ActivitySection() {
  const { log } = useContent();
  const { entries, openEditor } = useLogView();
  return (
    <Section title={log.sections.activity}>
      <EntryCard
        kind="exercise"
        entries={entries.filter(({ kind }) => kind === "exercise")}
        onEdit={openEditor}
      />
    </Section>
  );
}

export function MealsSection() {
  const { log } = useContent();
  const { entries, openEditor } = useLogView();
  return (
    <Section title={log.sections.meals}>
      {Utils.meals.map((meal) => (
        <EntryCard
          key={meal}
          kind={meal}
          entries={entries.filter(({ kind }) => kind === meal)}
          onEdit={openEditor}
        />
      ))}
    </Section>
  );
}

export function AddFoodSection() {
  const { log } = useContent();
  const { openEditor } = useLogView();
  return (
    <Section title={log.sections.addFood}>
      <Box>
        {Utils.meals.map((meal) => (
          <Button
            key={meal}
            appearance="outline"
            onPress={() => openEditor({ kind: meal, named: true })}
          >
            {log.kinds[meal]}
          </Button>
        ))}
      </Box>
    </Section>
  );
}

export function RecentFoodsSection() {
  const { common, log } = useContent();
  const { openEditor } = useLogView();
  const { foods, failed, reload } = useRecentFoods();

  return (
    <Section title={log.sections.recentFoods}>
      {failed ? (
        <Box>
          <CustomText>{log.foodsLoadError}</CustomText>
          <Button appearance="outline" onPress={reload}>
            {common.retry}
          </Button>
        </Box>
      ) : foods?.length ? (
        foods.map((food) => (
          <RecentFoodCard
            key={JSON.stringify([food.kind, food.name, food.value])}
            food={food}
            onEdit={openEditor}
          />
        ))
      ) : (
        <Box>
          <CustomText>{foods ? log.foodsEmpty : log.foodsLoading}</CustomText>
        </Box>
      )}
    </Section>
  );
}
