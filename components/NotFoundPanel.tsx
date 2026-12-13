import { useRouter } from "expo-router";

import { Button, Card, CustomText, Section } from "./ui";

export function NotFoundPanel() {
  const router = useRouter();
  return (
    <Section title="Page not found">
      <Card>
        <CustomText>This link does not match an Aristo Fit screen.</CustomText>
        <Button onPress={() => router.replace("/dashboard")}>Go to Dashboard</Button>
      </Card>
    </Section>
  );
}
