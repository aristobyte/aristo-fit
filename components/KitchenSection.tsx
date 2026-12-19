import { useRouter } from "expo-router";
import { usePreferences } from "@/context";
import { useContent } from "@/hooks";
import { Box } from "./Box";
import { ActionRow, Section } from "./ui";

export const KitchenSection = () => {
  const { options } = usePreferences();
  const router = useRouter();
  const { extras: copy } = useContent();
  return (
    <Section title={copy.kitchen}>
      <Box>
        <ActionRow
          icon="Heart"
          label={copy.favourites}
          detail={copy.savedCount(options.favourites.length)}
          onPress={() => router.push("/settings/saved")}
        />
        <ActionRow
          divider
          icon="CheckList"
          label={copy.shopping}
          detail={copy.listCount(options.shopping.length)}
          onPress={() => router.push("/settings/shopping")}
        />
      </Box>
    </Section>
  );
};
