import { Spinner } from "../ui/Spinner";
import { EmptyState } from "../EmptyState";
import { LogCalendar } from "./LogCalendar";
import type { SheetScreenId, Editor } from "@/types";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { type ScrollView } from "react-native";

import { Constants, Utils } from "@/services";
import { useAchievements, LogViewContext } from "@/context";
import { useContent, useDailyLog, useLogEditor } from "@/hooks";

import { Box } from "../Box";
import { BottomSheet } from "./BottomSheet";
import { Button, CustomText, FilterResults, ScreenBody } from "../ui";

export const DailyLog = ({
  children,
  calendar = false,
  tabbed = false,
  showEmptyDay = true,
}: {
  children: ReactNode;
  calendar?: boolean;
  tabbed?: boolean;
  showEmptyDay?: boolean;
}) => {
  const afterClose = useRef<(() => void) | null>(null);
  const scroll = useRef<ScrollView>(null);
  const { common, log, training, diary } = useContent();
  const { today, selectDay, date, entries, failed, refresh, save, remove } = useDailyLog();
  const past = date !== today.date;
  const [dialog, setDialog] = useState<{ editor: Editor; date: Date; directRemoval: boolean }>();
  const [id, setId] = useState<SheetScreenId>(Constants.Screens.LOG_EDITOR);
  const editor = dialog?.date === date ? dialog.editor : undefined;
  const { block } = useAchievements();
  const opened = !!editor;
  useEffect(() => {
    if (opened) {
      block(true);
      return () => block(false);
    }
  }, [opened, block]);
  const form = useLogEditor({
    editor,
    save,
    remove,
    dayWeight: entries?.find((e) => e.kind === "weight")?.value,
  });

  const openEditor = (nextEditor: Editor, action?: "remove") => {
    form.reset(nextEditor);
    const directRemoval = action === "remove" && nextEditor.entry !== undefined && (nextEditor.named || nextEditor.kind === "coffee");
    setId(directRemoval ? Constants.Screens.REMOVE_LOG_ENTRY : Constants.Screens.LOG_EDITOR);
    setDialog({ editor: nextEditor, date, directRemoval });
  };

  const toggleConfirmation = () => {
    form.clearError();
    setId((current) =>
      current === Constants.Screens.LOG_EDITOR
        ? Constants.Screens.REMOVE_LOG_ENTRY
        : Constants.Screens.LOG_EDITOR,
    );
  };

  return (
    <ScreenBody tabbed={tabbed} scrollRef={scroll}>
      {calendar && <LogCalendar date={date} today={today} select={selectDay} entries={entries} />}
      {past && !calendar && (
        <Box style={{ flexDirection: "row", alignItems: "center" }}>
          <CustomText style={{ flex: 1, fontWeight: "600" }}>
            {diary.logging(diary.full(date))}
          </CustomText>
          <Button appearance="secondary" icon="CalendarCheck" onPress={() => selectDay(today.date)}>
            {log.sections.today}
          </Button>
        </Box>
      )}
      {failed ? (
        <Box>
          <CustomText>{log.loadError}</CustomText>
          <Button onPress={refresh}>{common.retry}</Button>
        </Box>
      ) : entries ? (
        <LogViewContext.Provider
          value={{
            date,
            entries,
            openEditor,
            scrollToTop: () => scroll.current?.scrollTo({ y: 0, animated: false }),
          }}
        >
          {showEmptyDay && calendar && past && !entries.some(Utils.isLoggedEntry) && (
            <EmptyState scene="diary" title={diary.emptyDay} detail={diary.dayHint} />
          )}
          <FilterResults initial criteria={[date]} style={{ gap: Constants.SECTION_GAP }}>
            {children}
          </FilterResults>
          {editor && dialog && (
            <BottomSheet
              id={id}
              screenProps={{
                form,
                toggleConfirmation,
                directRemoval: dialog.directRemoval,
                open: openEditor,
                chooser:
                  editor.pick &&
                  editor.kind !== "coffee" &&
                  editor.kind !== "water" &&
                  editor.kind !== "budget" &&
                  editor.kind !== "weight"
                    ? editor.kind
                    : undefined,
                afterClose: (action) => {
                  afterClose.current = action;
                },
              }}
              title={
                id === Constants.Screens.REMOVE_LOG_ENTRY
                  ? log.editor.confirmRemoval + (past ? " · " + diary.full(date) : "")
                  : editor.create
                    ? editor.kind === "exercise"
                      ? training.createWorkout
                      : training.newMeal(log.kinds[form.kind])
                    : past
                      ? log.kinds[editor.kind] + " · " + diary.full(date)
                      : log.kinds[editor.kind]
              }
              dismissDisabled={form.busy}
              onDismiss={() => {
                const action = afterClose.current;
                afterClose.current = null;
                setDialog(undefined);
                action?.();
              }}
            />
          )}
        </LogViewContext.Provider>
      ) : (
        <Spinner label={log.loading} />
      )}
    </ScreenBody>
  );
};

export * from "./Sections";
