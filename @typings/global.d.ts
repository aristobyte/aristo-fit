declare global {
  import { StackNavigationProp } from "@react-navigation/stack";
  type RootStackParamList = {
    dashboard: undefined;
    log: undefined;
    add: undefined;
    workout: undefined;
    discover: undefined;
    "recipe/[id]": { id: string };
  };
  type AppNavigationProps = StackNavigationProp<RootStackParamList>;
}
export {};
