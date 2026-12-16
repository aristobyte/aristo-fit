import ExternalBottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { useCallback, useRef } from "react";
import { Modal, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors, Utils } from "@/config";
import { useContent } from "@/hooks";

import { type SheetScreenId, type SheetScreenProps } from "@/config";
import { CustomPressable, CustomText } from "./Primitives";

type Props = {
  id: SheetScreenId;
  screenProps: SheetScreenProps;
  title: string;
  onDismiss: () => void;
  dismissDisabled?: boolean;
};

const snapPoints = ["52%", "92%"];

export function BottomSheet({
  id,
  screenProps,
  title,
  onDismiss,
  dismissDisabled = false,
}: Props) {
  const { sheet: content } = useContent();
  const sheet = useRef<ExternalBottomSheet>(null);
  const { top, bottom } = useSafeAreaInsets();
  const dismiss = useCallback(() => sheet.current?.forceClose(), []);

  function requestDismiss() {
    if (!dismissDisabled) dismiss();
  }

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.56}
        accessibilityLabel={content.dismissBackdrop}
        pressBehavior={dismissDisabled ? "none" : "close"}
      />
    ),
    [content.dismissBackdrop, dismissDisabled],
  );

  return (
    <Modal
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={requestDismiss}
    >
      <GestureHandlerRootView style={styles.root}>
        <ExternalBottomSheet
          ref={sheet}
          snapPoints={snapPoints}
          enableDynamicSizing={false}
          enablePanDownToClose={!dismissDisabled}
          topInset={top}
          backdropComponent={renderBackdrop}
          backgroundStyle={styles.background}
          handleIndicatorStyle={styles.handle}
          keyboardBehavior="interactive"
          keyboardBlurBehavior="restore"
          android_keyboardInputMode="adjustResize"
          onClose={onDismiss}
        >
          <BottomSheetScrollView
            accessibilityViewIsModal
            contentContainerStyle={[
              styles.content,
              { paddingBottom: Math.max(bottom, 16) },
            ]}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.header}>
              <CustomText accessibilityRole="header" style={styles.title}>
                {title}
              </CustomText>
              <CustomPressable
                accessibilityLabel={content.close}
                disabled={dismissDisabled}
                style={[styles.close, dismissDisabled && styles.disabled]}
                onPress={requestDismiss}
              >
                <CustomText style={styles.closeText}>
                  {content.closeSymbol}
                </CustomText>
              </CustomPressable>
            </View>
            {Utils.renderScreen(id, { ...screenProps, dismiss })}
          </BottomSheetScrollView>
        </ExternalBottomSheet>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  background: { backgroundColor: Colors.PRIMARY_BRIGHT, borderRadius: 24 },
  handle: { backgroundColor: Colors.GREY, opacity: 0.45 },
  content: { paddingHorizontal: 20 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: { flex: 1, fontSize: 22, fontWeight: "600" },
  close: {
    minHeight: 44,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: Colors.PRIMARY,
  },
  closeText: { fontSize: 26 },
  disabled: { opacity: 0.5 },
});
