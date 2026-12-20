import { useRouter } from "expo-router";
import { usePreferences } from "@/context";
import { useContent } from "@/hooks";
import { Box } from "./Box";
import { ActionRow, Section } from "./ui";

export const KitchenSection = () => {
  const { options } = usePreferences();
  const router = useRouter();
  const { extras: copy, training, planner } = useContent();
  return (
    <>
      <Section title={copy.kitchen}>
        <Box>
          <ActionRow
            icon="Heart"
            label={copy.favourites}
            detail={copy.savedCount(
              options.favourites.length + options.templates.filter((t) => t.kind !== "exercise").length,
            )}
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
      <Section title={training.activity}>
        <Box>
          <ActionRow
            icon="CalendarCheck"
            label={planner.my}
            detail={planner.calendar}
            onPress={() => router.push("/user/my-workout")}
          />
          <ActionRow
            divider
            icon="Dumbbell"
            label={training.saved}
            detail={copy.savedCount(
              options.workouts.length + options.templates.filter((t) => t.kind === "exercise").length,
            )}
            onPress={() => router.push("/settings/workouts")}
          />
        </Box>
      </Section>
    </>
  );
};
