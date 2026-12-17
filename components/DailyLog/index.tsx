import { useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, type ScrollView } from "react-native";

import { Colors, Screens, type Editor } from "@/config";
import { LogViewContext } from "@/context";
import { useContent, useDailyLog, useLogEditor } from "@/hooks";

import { Box } from "../Box";
import { BottomSheet, Button, CustomText, ScreenBody } from "../ui";

export function DailyLog({ children }: { children: ReactNode }) {
  const scroll = useRef<ScrollView>(null);
  const { common, log } = useContent();
  const { date, entries, failed, refresh, save, remove } = useDailyLog();
  const [dialog, setDialog] = useState<{ editor: Editor; date: Date }>();
  const [id, setId] = useState<Screens.LOG_EDITOR | Screens.REMOVE_LOG_ENTRY>(Screens.LOG_EDITOR);
  const editor = dialog?.date === date ? dialog.editor : undefined;
  const form = useLogEditor({ editor, save, remove });

  function openEditor(nextEditor: Editor) {
    form.reset(nextEditor);
    setId(Screens.LOG_EDITOR);
    setDialog({ editor: nextEditor, date });
  }

  function toggleConfirmation() {
    form.clearError();
    setId((current) => current === Screens.LOG_EDITOR ? Screens.REMOVE_LOG_ENTRY : Screens.LOG_EDITOR);
  }

  return (
    <ScreenBody tabbed scrollRef={scroll}>
      {failed ? (
        <Box>
          <CustomText>{log.loadError}</CustomText>
          <Button appearance="outline" onPress={refresh}>
            {common.retry}
          </Button>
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
          {editor && (
            <BottomSheet
              id={id}
              screenProps={{ form, toggleConfirmation }}
              title={id === Screens.REMOVE_LOG_ENTRY ? log.editor.confirmRemoval : log.kinds[editor.kind]}
              dismissDisabled={form.busy}
              onDismiss={() => setDialog(undefined)}
            />
          )}
        </LogViewContext.Provider>
      ) : (
        <ActivityIndicator
          accessibilityLabel={log.loading}
          color={Colors.TINT}
        />
      )}
    </ScreenBody>
  );
}

export * from "./Sections";
