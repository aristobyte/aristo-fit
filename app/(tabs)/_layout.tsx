import { Tabs } from "expo-router";
import { BottomTabBar } from "@/components";

export default function Layout() {
  return (
    <Tabs tabBar={(props) => <BottomTabBar {...props} />}>
      <Tabs.Screen name="dashboard" options={{ headerShown: true }} />
      <Tabs.Screen name="log" options={{ headerShown: true }} />
      <Tabs.Screen name="add" options={{ headerShown: true }} />
      <Tabs.Screen name="goals" options={{ headerShown: true }} />
      <Tabs.Screen name="discover" options={{ headerShown: true }} />
    </Tabs>
  );
}
