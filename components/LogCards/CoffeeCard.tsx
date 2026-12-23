import { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { Icons } from "@/icons";
import { useContent, useTheme } from "@/hooks";
import { CoffeeService, Constants, Utils } from "@/services";
import type { Editor, LogEntry } from "@/types";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText, DisclosureArrow, FilterResults, MotionItem, Reveal } from "../ui";

export function CoffeeCard({
  entries,
  onEdit,
}: {
  entries: LogEntry[];
  onEdit: (editor: Editor, action?: "remove") => void;
}) {
  const { coffee, log } = useContent();
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [width, setWidth] = useState((Constants.Coffee.maxIcons + 1) * 52);
  const servings = entries.map((entry) => ({ entry, ...CoffeeService.read(entry.session) }));
  const total = servings.reduce((sum, serving) => sum + serving.ml, 0);
  const limit = Math.max(1, Math.min(Constants.Coffee.maxIcons, Math.floor((width - 44) / 52)));
  const collapsed = servings.length > limit;

  useEffect(() => {
    if (!entries.length) setExpanded(false);
  }, [entries.length]);

  function edit(entry?: LogEntry, action?: "remove") {
    onEdit({ kind: "coffee", named: false, entry }, action);
  }

  function toggle() {
    setExpanded((current) => !current);
  }

  return (
    <Box>
      <View style={styles.row}>
        <View style={styles.summary}>
          <View style={styles.heading}>
            <Icons.Coffee color={colors.gold} size={19} />
            <CustomText style={styles.title}>{log.kinds.coffee}</CustomText>
          </View>
          <FilterResults criteria={[total, Utils.sumEntries(entries)]}>
            <CustomText style={styles.amount}>
              {log.water(total)} · {log.calories(Utils.sumEntries(entries))}
            </CustomText>
          </FilterResults>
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
      {servings.length > 0 && (
        <View style={styles.icons} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          {collapsed ? (
            <CustomPressable
              accessibilityRole="button"
              accessibilityLabel={coffee.servings + " " + servings.length}
              accessibilityState={{ expanded }}
              animate={false}
              style={[styles.heading, { minHeight: 44, flex: 1 }]}
              onPress={toggle}
            >
              <Icons.Coffee color={colors.gold} size={32} />
              <FilterResults criteria={[servings.length]}>
                <CustomText>× {servings.length}</CustomText>
              </FilterResults>
              <DisclosureArrow expanded={expanded} />
            </CustomPressable>
          ) : (
            <>
              {servings.map(({ entry, ml, milkPercent }) => (
                <MotionItem key={entry.id}>
                  <CustomPressable
                    accessibilityLabel={
                      coffee.edit + " · " + log.water(ml) + " · " +
                      (milkPercent ? coffee.milk + " " + milkPercent + "%" : coffee.black)
                    }
                    style={styles.icon}
                    onPress={() => edit(entry)}
                  >
                    <Icons.Coffee color={colors.gold} size={28} />
                  </CustomPressable>
                </MotionItem>
              ))}
              <CustomPressable
                accessibilityLabel={coffee.servings + " " + servings.length}
                accessibilityState={{ expanded }}
                animate={false}
                onPress={toggle}
                style={[styles.icon, { marginLeft: "auto" }]}
              >
                <DisclosureArrow expanded={expanded} />
              </CustomPressable>
            </>
          )}
        </View>
      )}
      <Reveal open={expanded && servings.length > 0}>
        {servings.map(({ entry, ml, milkPercent }) => (
          <MotionItem key={entry.id} style={styles.entry}>
            <CustomPressable
              style={[styles.row, { flex: 1 }]}
              accessibilityLabel={coffee.edit + " · " + log.water(ml)}
              onPress={() => edit(entry)}
            >
              <CustomText style={styles.summary}>
                {log.water(ml)} · {milkPercent ? coffee.milk + " " + milkPercent + "%" : coffee.black}
              </CustomText>
              <CustomText>{log.calories(entry.value)}</CustomText>
              <Icons.ArrowRight color={colors.secondaryText} size={18} />
            </CustomPressable>
            <Button
              appearance="danger"
              accessibilityLabel={log.removeNamedEntry(
                [log.kinds.coffee, log.water(ml), milkPercent ? coffee.milk + " " + milkPercent + "%" : coffee.black].join(" · "),
              )}
              onPress={() => edit(entry, "remove")}
            />
          </MotionItem>
        ))}
      </Reveal>
    </Box>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  summary: { flex: 1, gap: 4 },
  entry: { flexDirection: "row", alignItems: "center", gap: 8 },
  heading: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 24 },
  title: { fontWeight: "600", fontSize: 17 },
  amount: { fontSize: 20, fontWeight: "700" },
  icons: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  icon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
