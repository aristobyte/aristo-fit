import { useState } from "react";
import { createThemedStyles, useContent, useTheme } from "@/hooks";
import { useProfileDetails } from "@/context";
import { Reveal } from "../ui/Motion";
import { Box } from "../Box";
import { CustomPressable, CustomText, Section } from "../ui";
import { Icons } from "@/icons";
import { StyleSheet } from "react-native";
import { Constants } from "@/constants";

const AnswerGroup = ({ title, lines }: { title: string; lines: string[] }) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const [expanded, toggle] = useState(false);
  return (
    <Box>
      <CustomPressable
        style={styles.row}
        animate={false}
        accessibilityState={{ expanded }}
        onPress={() => toggle(!expanded)}
      >
        <CustomText style={styles.title}>{title}</CustomText>
        {expanded ? (
          <Icons.Minus color={colors.accent} size={17} />
        ) : (
          <Icons.Plus color={colors.accent} size={17} />
        )}
      </CustomPressable>
      <Reveal open={expanded}>
        {lines.map((line) => (
          <CustomText key={line} style={styles.detail}>
            {line}
          </CustomText>
        ))}
      </Reveal>
    </Box>
  );
};

export const Answers = () => {
  const { answers } = useProfileDetails();
  const { plan: copy } = useContent();

  return (
    Object.keys(answers).length > 0 && (
      <Section title={copy.answers}>
        {Object.entries(answers).map(([title, lines]) => (
          <AnswerGroup key={title} title={title} lines={lines} />
        ))}
      </Section>
    )
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      padding: 16,
      borderRadius: 16,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      minHeight: 112,
    },
    summary: { flex: 1, gap: 6 },
    pressed: { opacity: 0.75 },
    title: { fontFamily: Constants.Fonts.SEMIBOLD, fontSize: 18 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
    },
    accent: {
      color: colors.accent,
      fontFamily: Constants.Fonts.SEMIBOLD,
      fontSize: 17,
    },
    detail: { color: colors.secondaryText, fontSize: 15, lineHeight: 21 },
    slot: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 12,
      gap: 4,
    },
  }),
);
