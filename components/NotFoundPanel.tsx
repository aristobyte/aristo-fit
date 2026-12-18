import { useRouter } from "expo-router";

import { useContent } from "@/hooks";

import { Box } from "./Box";
import { Button, CustomText, Section } from "./ui";

export const NotFoundPanel = () => {
  const { notFound } = useContent();
  const router = useRouter();
  return (
    <Section title={notFound.title}>
      <Box>
        <CustomText>{notFound.description}</CustomText>
        <Button onPress={() => router.replace("/dashboard")}>{notFound.goHome}</Button>
      </Box>
    </Section>
  );
};
