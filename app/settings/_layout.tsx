import React from "react";
import { Stack } from "expo-router";

export default function UserLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="index"
        options={{ headerShown: false, animation: "ios_from_left" }}
      />
      <Stack.Screen
        name="help-articles"
        options={{ headerShown: false, animation: "ios_from_left" }}
      />
    </Stack>
  );
}
