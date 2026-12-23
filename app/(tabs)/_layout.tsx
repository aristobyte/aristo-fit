import { useReducedMotion } from "@/context";
import { Tabs } from "expo-router";
import { BottomTabBar } from "@/components";

export default function Layout() {
  const reduced = useReducedMotion();
  return (
    <Tabs
      screenOptions={{ animation: reduced ? "none" : "fade" }}
      tabBar={function (props) {
        return <BottomTabBar {...props} />;
      }}
    >
      <Tabs.Screen name="dashboard" options={{ headerShown: false }} />
      <Tabs.Screen name="log" options={{ headerShown: false }} />
      <Tabs.Screen name="add" options={{ headerShown: false }} />
      <Tabs.Screen name="workout" options={{ headerShown: false }} />
      <Tabs.Screen name="discover" options={{ headerShown: false }} />
    </Tabs>
  );
}
