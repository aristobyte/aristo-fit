import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import { Button, Card, CustomText, Section } from "../ui";
import { readRecentFoods, type RecentFood } from "./logStorage";
import { number, titles, type Editor } from "./model";
import { styles } from "./styles";

export function RecentFoods({ onEdit }: { onEdit: (editor: Editor) => void }) {
  const [foods, setFoods] = useState<RecentFood[]>();
  const [request, setRequest] = useState(0);
  const [failedRequest, setFailedRequest] = useState<number>();
  const reload = useCallback(() => setRequest((value) => value + 1), []);
  useFocusEffect(reload);

  useEffect(() => {
    let active = true;
    readRecentFoods().then(
      (items) => { if (active) setFoods(items); },
      () => { if (active) setFailedRequest(request); },
    );
    return () => { active = false; };
  }, [request]);

  return (
    <Section title="Recent foods">
      {failedRequest === request ? (
        <Card>
          <CustomText>Could not load recent foods.</CustomText>
          <Button appearance="outline" onPress={reload}>Try again</Button>
        </Card>
      ) : foods?.length ? foods.map((food) => (
        <Card key={JSON.stringify([food.kind, food.name, food.value])}>
          <CustomText style={styles.cardTitle}>{food.name}</CustomText>
          <CustomText style={styles.detail}>{number.format(food.value)} kcal · {titles[food.kind]}</CustomText>
          <Button appearance="outline" pressableStyle={styles.action}
            onPress={() => onEdit({ kind: food.kind, named: true, defaults: food })}>
            Add again
          </Button>
        </Card>
      )) : (
        <Card>
          <CustomText>{foods ? "Foods you log will appear here for quick reuse." : "Loading recent foods…"}</CustomText>
        </Card>
      )}
    </Section>
  );
}
