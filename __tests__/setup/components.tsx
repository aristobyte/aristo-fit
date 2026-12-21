import "react-native-gesture-handler/jestSetup";
jest.mock("@gorhom/bottom-sheet", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Pressable, ScrollView, TextInput, View } =
    jest.requireActual<typeof import("react-native")>("react-native");

  const Sheet = React.forwardRef<
    { forceClose: () => void },
    {
      children: import("react").ReactNode;
      onClose: () => void;
      backdropComponent: (props: { onClose: () => void }) => import("react").ReactElement;
    }
  >(function MockSheet({ children, onClose, backdropComponent: Backdrop }, ref) {
    React.useImperativeHandle(ref, () => ({ forceClose: onClose }), [onClose]);
    return (
      <View>
        <Backdrop onClose={onClose} />
        {children}
      </View>
    );
  });

  return {
    __esModule: true,
    default: Sheet,
    BottomSheetScrollView: ScrollView,
    BottomSheetTextInput: TextInput,
    BottomSheetBackdrop: ({
      accessibilityLabel,
      pressBehavior,
      onClose,
    }: {
      accessibilityLabel: string;
      pressBehavior: string;
      onClose: () => void;
    }) => (
      <Pressable
        accessibilityLabel={accessibilityLabel}
        onPress={pressBehavior === "close" ? onClose : undefined}
      />
    ),
  };
});
