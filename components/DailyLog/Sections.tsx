import { Spinner } from "../ui/Spinner";
import { EmptyState } from "../EmptyState";
import { Constants } from "@/services";
import { useConfig, useContent, useLogView, useRecentFoods } from "@/hooks";

import { CoffeeCard } from "../LogCards/CoffeeCard";
import { Box } from "../Box";
import { BudgetCard, EntryCard, MeasurementCard, RecentFoodCard } from "../LogCards";
import { ActionRow, Button, CustomText, Section } from "../ui";

export const BudgetSection = ({ heading = "budget" }: { heading?: "budget" | "today" | "goal" }) => {
  const { log } = useContent();
  const { entries, openEditor } = useLogView();
  return (
    <Section title={log.sections[heading]}>
      <BudgetCard entries={entries} onEdit={openEditor} />
    </Section>
  );
};

export function MeasurementsSection() {
  const { log } = useContent();
  const { entries, openEditor } = useLogView();
  return (
    <Section title={log.sections.measurements}>
      <MeasurementCard
        kind={Constants.MetricKinds.WEIGHT}
        entry={entries.find(({ kind }) => kind === Constants.MetricKinds.WEIGHT)}
        onEdit={openEditor}
      />
      <MeasurementCard
        kind={Constants.MetricKinds.WATER}
        entry={entries.find(({ kind }) => kind === Constants.MetricKinds.WATER)}
        onEdit={openEditor}
      />
      <CoffeeCard entries={entries.filter(({ kind }) => kind === "coffee")} onEdit={openEditor} />
    </Section>
  );
}

export const ActivitySection = () => {
  const { log } = useContent();
  const { entries, openEditor } = useLogView();
  return (
    <Section title={log.sections.activity}>
      <EntryCard
        kind={Constants.EntryKinds.EXERCISE}
        entries={entries.filter(({ kind }) => kind === Constants.EntryKinds.EXERCISE)}
        onEdit={openEditor}
      />
    </Section>
  );
};

export const MealsSection = () => {
  const { logMeals } = useConfig();
  const { log } = useContent();
  const { entries, openEditor } = useLogView();
  return (
    <Section title={log.sections.meals}>
      {logMeals.map((meal) => (
        <EntryCard
          key={meal}
          kind={meal}
          entries={entries.filter(({ kind }) => kind === meal)}
          onEdit={openEditor}
        />
      ))}
    </Section>
  );
};

export const AddFoodSection = () => {
  const { logMeals, entryStyles } = useConfig();
  const { log, training } = useContent();
  const { openEditor } = useLogView();
  return (
    <Section title={training.createMeal}>
      <Box>
        {logMeals.map((meal, index) => (
          <ActionRow
            key={meal}
            {...entryStyles[meal]}
            add
            divider={index > 0}
            label={log.kinds[meal]}
            onPress={() => openEditor({ kind: meal, named: true, create: true })}
          />
        ))}
      </Box>
    </Section>
  );
};

export const RecentFoodsSection = () => {
  const { common, log, diary } = useContent();
  const { openEditor } = useLogView();
  const { foods, failed, reload } = useRecentFoods();

  return (
    <Section title={log.sections.recentFoods}>
      {failed ? (
        <Box>
          <CustomText>{log.foodsLoadError}</CustomText>
          <Button onPress={reload}>{common.retry}</Button>
        </Box>
      ) : foods?.length ? (
        foods.map((food) => (
          <RecentFoodCard
            key={JSON.stringify([food.kind, food.name, food.value])}
            food={food}
            onEdit={openEditor}
          />
        ))
      ) : foods ? (
        <EmptyState scene="food" title={diary.recent} detail={log.foodsEmpty} />
      ) : (
        <Spinner label={log.foodsLoading} />
      )}
    </Section>
  );
};
