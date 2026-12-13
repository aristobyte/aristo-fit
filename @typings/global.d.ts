declare global {
  import { StackNavigationProp } from "@react-navigation/stack";
  type RootStackParamList = {
    dashboard: undefined;
    log: undefined;
    add: undefined;
    goals: undefined;
    discover: undefined;
    "disover/[id]": { postId: string };
  };
  type AppNavigationProps = StackNavigationProp<RootStackParamList>;
}
export {};
