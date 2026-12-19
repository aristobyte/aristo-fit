import { EmptyState } from "./EmptyState";
import { useRouter } from "expo-router";

import { useContent } from "@/hooks";

import { Section } from "./ui";

export const NotFoundPanel = () => {
  const { notFound } = useContent();
  const router = useRouter();
  return (
    <Section title={notFound.title}>
      <EmptyState
        scene="search"
        title={notFound.description}
        action={{ label: notFound.goHome, onPress: () => router.replace("/dashboard") }}
      />{" "}
    </Section>
  );
};
