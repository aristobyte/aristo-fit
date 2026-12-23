import { useState } from "react";
import { View, StyleSheet } from "react-native";
import { Icons } from "@/icons";
import { useContent, useTheme } from "@/hooks";
import { CoffeeService, Constants, Utils } from "@/services";
import type { Editor, LogEntry } from "@/types";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText } from "../ui";

export function CoffeeCard({
  entries,
  onEdit,
}: {
  entries: LogEntry[];
  onEdit: (editor: Editor) => void;
}) {
  const { coffee, log } = useContent();
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [width, setWidth] = useState(Constants.Coffee.maxIcons * 52);
  const servings = entries.map((entry) => ({ entry, ...CoffeeService.read(entry.session) }));
  const total = servings.reduce((sum, serving) => sum + serving.ml, 0);
  const limit = Math.max(1, Math.min(Constants.Coffee.maxIcons, Math.floor((width + 8) / 52)));
  const collapsed = servings.length > limit;

  function edit(entry?: LogEntry) {
    onEdit({ kind: "coffee", named: false, entry });
  }

  return (
    <Box>
      <View style={styles.row}>
        <View style={styles.summary}>
          <View style={styles.heading}>
            <Icons.Coffee color={colors.gold} size={19} />
            <CustomText style={styles.title}>{log.kinds.coffee}</CustomText>
          </View>
          <CustomText style={styles.amount}>
            {log.water(total)} · {log.calories(Utils.sumEntries(entries))}
          </CustomText>
        </View>
        <Button
          tone="gold"
          appearance="solid"
          accessibilityLabel={coffee.add}
          onPress={() => edit()}
        >
          {log.logEntry}
        </Button>
      </View>
      <View style={styles.icons} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {collapsed ? (
          <CustomPressable
            accessibilityRole="button"
            accessibilityLabel={coffee.servings + " " + servings.length}
            accessibilityState={{ expanded }}
            style={[styles.heading, { minHeight: 44 }]}
            onPress={() => setExpanded(!expanded)}
          >
            <Icons.Coffee color={colors.gold} size={32} />
            <CustomText>× {servings.length}</CustomText>
          </CustomPressable>
        ) : (
          servings.map(({ entry, ml, milkPercent }) => (
            <CustomPressable
              key={entry.id}
              accessibilityLabel={
                coffee.edit +
                " · " +
                log.water(ml) +
                " · " +
                (milkPercent ? coffee.milk + " " + milkPercent + "%" : coffee.black)
              }
              style={styles.icon}
              onPress={() => edit(entry)}
            >
              <Icons.Coffee color={colors.gold} size={28} />
            </CustomPressable>
          ))
        )}
      </View>
      {collapsed &&
        expanded &&
        servings.map(({ entry, ml, milkPercent }) => (
          <CustomPressable
            key={entry.id}
            style={styles.row}
            accessibilityLabel={coffee.edit + " · " + log.water(ml)}
            onPress={() => edit(entry)}
          >
            <CustomText style={styles.summary}>
              {log.water(ml)} · {milkPercent ? coffee.milk + " " + milkPercent + "%" : coffee.black}
            </CustomText>
            <CustomText>{log.calories(entry.value)}</CustomText>
            <Icons.ArrowRight color={colors.secondaryText} size={18} />
          </CustomPressable>
        ))}
    </Box>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  summary: { flex: 1, gap: 4 },
  heading: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 24 },
  title: { fontWeight: "600", fontSize: 17 },
  amount: { fontSize: 20, fontWeight: "700" },
  icons: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  icon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
