import { View, ScrollView } from "react-native";
import { Button } from "./Button";
import type { AccentTone } from "@/types";

export const TypeFilter = <T extends string>({
  options,
  value,
  onChange,
  tone = "accent",
  wrap = false,
  disabled = false,
}: {
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
  tone?: AccentTone;
  wrap?: boolean;
  disabled?: boolean;
}) => {
  const buttons = (Object.keys(options) as T[]).map((key) => (
    <Button
      key={key}
      selected={key === value}
      disabled={disabled}
      tone={tone}
      appearance={key === value ? "solid" : "secondary"}
      onPress={() => onChange(key)}
    >
      {options[key]}
    </Button>
  ));
  return wrap ? (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>{buttons}</View>
  ) : (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7 }}>
      {buttons}
    </ScrollView>
  );
};
