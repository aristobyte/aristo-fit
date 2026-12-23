import type { SheetScreenId, SheetScreenProps } from "@/types";
import ExternalBottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { useCallback, useRef } from "react";
import { Modal, StyleSheet, View } from "react-native";
import { Easing } from "react-native-reanimated";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CustomPressable, CustomText } from "../ui/Primitives";

import { Constants, Utils } from "@/services";
import { createThemedStyles, useTheme, useContent } from "@/hooks";
import { LogEditorScreen } from "../LogEditor/LogEditorScreen";
import { RemoveLogEntryScreen } from "../LogEditor/RemoveLogEntryScreen";
import { Icons } from "@/icons";

const sheetTiming = { duration: 250, easing: Easing.out(Easing.quad) };

type Props = {
  id: SheetScreenId;
  screenProps: SheetScreenProps;
  title: string;
  onDismiss: () => void;
  dismissDisabled?: boolean;
};

export const BottomSheet = ({
  id,
  screenProps,
  title,
  onDismiss,
  dismissDisabled = false,
}: Props) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const removal = id === Constants.Screens.REMOVE_LOG_ENTRY;
  const { icon, tone } = screenProps.form.style;
  const Icon = removal ? Icons.Trash : Icons[icon];
  const tint = removal ? colors.crimson : colors[tone];
  const SheetContent =
    id === Constants.Screens.LOG_EDITOR
      ? LogEditorScreen
      : RemoveLogEntryScreen;
  const { sheet: content } = useContent();
  const sheet = useRef<ExternalBottomSheet>(null);
  const { top, bottom } = useSafeAreaInsets();
  const dismiss = useCallback(() => sheet.current?.forceClose(), []);

  const requestDismiss = () => {
    if (!dismissDisabled) dismiss();
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={Constants.SHEET_OPEN_INDEX}
        disappearsOnIndex={Constants.SHEET_CLOSED_INDEX}
        opacity={Constants.SHEET_BACKDROP_OPACITY}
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
          animationConfigs={sheetTiming}
          index={
            id === Constants.Screens.LOG_EDITOR &&
            (screenProps.form.named ||
              screenProps.form.kind === "coffee" ||
              screenProps.chooser === "exercise")
              ? Constants.SHEET_MAX_INDEX
              : Constants.SHEET_OPEN_INDEX
          }
          snapPoints={Constants.SHEET_SNAP_POINTS}
          enableDynamicSizing={false}
          enablePanDownToClose={!dismissDisabled}
          topInset={top}
          backdropComponent={renderBackdrop}
          backgroundStyle={styles.background}
          handleIndicatorStyle={[styles.handle, { backgroundColor: tint }]}
          keyboardBehavior="interactive"
          keyboardBlurBehavior="restore"
          android_keyboardInputMode="adjustPan"
          enableBlurKeyboardOnGesture
          onClose={onDismiss}
        >
          <BottomSheetScrollView
            key={screenProps.chooser ?? "entry"}
            accessibilityViewIsModal
            contentContainerStyle={[
              styles.content,
              { paddingBottom: bottom + Constants.SHEET_MIN_BOTTOM_PADDING },
            ]}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={[
                styles.header,
                { paddingLeft: Constants.CARD_PADDING, paddingVertical: 10 },
              ]}
            >
              <View
                style={{
                  padding: 12,
                  borderRadius: 17,
                  backgroundColor: Utils.mix(colors.surface, tint, 0.13),
                }}
              >
                <Icon size={26} color={tint} />
              </View>
              <CustomText accessibilityRole="header" style={styles.title}>
                {title}
              </CustomText>
              <CustomPressable
                accessibilityLabel={content.close}
                disabled={dismissDisabled}
                style={[styles.close, dismissDisabled && styles.disabled]}
                onPress={requestDismiss}
              >
                <Icons.Times size={22} color={colors.text} />
              </CustomPressable>
            </View>
            <SheetContent {...screenProps} dismiss={dismiss} />
          </BottomSheetScrollView>
        </ExternalBottomSheet>
      </GestureHandlerRootView>
    </Modal>
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    root: { flex: 1 },
    background: {
      backgroundColor: colors.surface,
      borderRadius: Constants.SHEET_CORNER_RADIUS,
    },
    handle: { backgroundColor: colors.secondaryText, opacity: 0.45 },
    content: { paddingHorizontal: 0 },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    title: { flex: 1, fontSize: 22, fontWeight: "600", paddingHorizontal: 0 },
    close: {
      alignItems: "center",
      justifyContent: "center",
      width: Constants.MIN_TOUCH_SIZE,
      height: Constants.MIN_TOUCH_SIZE,
      borderRadius: 22,
      marginLeft: "auto",
      marginRight: 6,
    },
    disabled: { opacity: 0.5 },
  }),
);
