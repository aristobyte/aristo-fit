import { createContext, useContext, useState, type ReactNode } from "react";
import { ActivityIndicator } from "react-native";

import { Colors } from "@/config";

import { Button, Card, CustomText, ScreenBody, Section } from "../ui";
import { BudgetCard, EntryCard, MeasurementCard } from "./Cards";
import { LogEditor } from "./LogEditor";
import { RecentFoods } from "./RecentFoods";
import type { LogEntry } from "./logStorage";
import { meals, titles, type Editor } from "./model";
import { styles } from "./styles";
import { useDailyLog } from "./useDailyLog";

const dateLabel = new Intl.DateTimeFormat(undefined, {
  weekday: "long", month: "long", day: "numeric",
});

type LogView = { date: Date; entries: LogEntry[]; openEditor: (editor: Editor) => void };
const LogViewContext = createContext<LogView | null>(null);

function useLogView() {
  const view = useContext(LogViewContext);
  if (!view) throw new Error("Log sections must be rendered inside DailyLog.");
  return view;
}

export function DailyLog({ children }: { children: ReactNode }) {
  const { date, entries, failed, refresh, save, remove } = useDailyLog();
  const [dialog, setDialog] = useState<{ editor: Editor; date: Date }>();

  return (
    <ScreenBody tabbed>
      {failed ? (
        <Card>
          <CustomText>Could not load today’s log.</CustomText>
          <Button appearance="outline" onPress={refresh}>Try again</Button>
        </Card>
      ) : entries ? (
        <LogViewContext.Provider value={{
          date, entries, openEditor: (editor) => setDialog({ editor, date }),
        }}>
          {children}
          {dialog?.date === date && (
            <LogEditor editor={dialog.editor} close={() => setDialog(undefined)} save={save} remove={remove} />
          )}
        </LogViewContext.Provider>
      ) : <ActivityIndicator accessibilityLabel="Loading daily log" color={Colors.TINT} />}
    </ScreenBody>
  );
}

export function BudgetSection({ title = "Budget" }: { title?: string }) {
  const { date, entries, openEditor } = useLogView();
  return (
    <Section title={title}>
      <CustomText style={styles.date}>{dateLabel.format(date)}</CustomText>
      <BudgetCard entries={entries} onEdit={openEditor} />
    </Section>
  );
}

export function MeasurementsSection() {
  const { entries, openEditor } = useLogView();
  return (
    <Section title="Measurements">
      <MeasurementCard kind="weight" entry={entries.find(({ kind }) => kind === "weight")} onEdit={openEditor} />
      <MeasurementCard kind="water" entry={entries.find(({ kind }) => kind === "water")} onEdit={openEditor} />
    </Section>
  );
}

export function ActivitySection() {
  const { entries, openEditor } = useLogView();
  return (
    <Section title="Activity">
      <EntryCard kind="exercise" entries={entries.filter(({ kind }) => kind === "exercise")} onEdit={openEditor} />
    </Section>
  );
}

export function MealsSection() {
  const { entries, openEditor } = useLogView();
  return (
    <Section title="Meals">
      {meals.map((meal) => (
        <EntryCard key={meal} kind={meal} entries={entries.filter(({ kind }) => kind === meal)} onEdit={openEditor} />
      ))}
    </Section>
  );
}

export function AddFoodSection() {
  const { openEditor } = useLogView();
  return (
    <Section title="Add food">
      <Card>
        {meals.map((meal) => (
          <Button key={meal} appearance="outline" onPress={() => openEditor({ kind: meal, named: true })}>
            {titles[meal]}
          </Button>
        ))}
      </Card>
    </Section>
  );
}

export function RecentFoodsSection() {
  const { openEditor } = useLogView();
  return <RecentFoods onEdit={openEditor} />;
}
