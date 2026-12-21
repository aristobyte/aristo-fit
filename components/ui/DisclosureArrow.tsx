import { useReducedMotion } from "@/context";
import { Disclosure } from "@/icons";
import { useTheme } from "@/hooks";

type Props = { expanded: boolean; variant?: "arrow" | "calendar" | "plus" };

export const DisclosureArrow = ({ expanded, variant = "arrow" }: Props) => {
  const reduced = useReducedMotion();
  const { colors } = useTheme();
  return (
    <Disclosure
      expanded={expanded}
      reduced={reduced}
      variant={variant}
      size={variant === "calendar" ? 16 : variant === "plus" ? 17 : 20}
      color={expanded || variant === "plus" ? colors.accent : colors.secondaryText}
    />
  );
};
