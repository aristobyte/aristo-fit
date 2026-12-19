import type { SheetScreenId, Editor } from "@/types";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, type ScrollView } from "react-native";

import { Constants } from "@/services";
import { useAchievements, LogViewContext } from "@/context";
import { useTheme, useContent, useDailyLog, useLogEditor } from "@/hooks";

import { Box } from "../Box";
import { BottomSheet, Button, CustomText, ScreenBody } from "../ui";

export const DailyLog = ({ children }: { children: ReactNode }) => {
  const { colors } = useTheme();
  const scroll = useRef<ScrollView>(null);
  const { common, log, training } = useContent();
  const { date, entries, failed, refresh, save, remove } = useDailyLog();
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
  const form = useLogEditor({ editor, save, remove });

  const openEditor = (nextEditor: Editor, action?: "remove") => {
    form.reset(nextEditor);
    const directRemoval = action === "remove" && nextEditor.entry !== undefined && nextEditor.named;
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
    <ScreenBody tabbed scrollRef={scroll}>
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
          {children}
          {editor && dialog && (
            <BottomSheet
              id={id}
              screenProps={{ form, toggleConfirmation, directRemoval: dialog.directRemoval }}
              title={
                id === Constants.Screens.REMOVE_LOG_ENTRY
                  ? log.editor.confirmRemoval
                  : editor.create
                    ? editor.kind === "exercise"
                      ? training.createWorkout
                      : training.newMeal(log.kinds[editor.kind])
                    : log.kinds[editor.kind]
              }
              dismissDisabled={form.busy}
              onDismiss={() => setDialog(undefined)}
            />
          )}
        </LogViewContext.Provider>
      ) : (
        <ActivityIndicator accessibilityLabel={log.loading} color={colors.accent} />
      )}
    </ScreenBody>
  );
};

export * from "./Sections";
