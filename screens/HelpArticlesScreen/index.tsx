import { useState } from "react";
import { Reveal, ActionRow, Box, ScreenBody, Section, CustomText } from "@/components";
import { useContent } from "@/hooks";

export const HelpArticlesScreen = ({ faq = false }: { faq?: boolean }) => {
  const { extras: copy } = useContent();
  const [open, setOpen] = useState<number>();
  return (
    <ScreenBody>
      <Section title={faq ? copy.faq : copy.help}>
        {(faq ? copy.questions : copy.articles).map(([title, detail], i) => (
          <Box key={title}>
            <ActionRow
              label={title}
              expanded={i === open}
              icon={faq ? "Help" : "Book"}
              onPress={() => setOpen(i === open ? undefined : i)}
            />
            <Reveal open={open === i}>
              <CustomText style={{ lineHeight: 23 }}>{detail}</CustomText>
            </Reveal>
          </Box>
        ))}
      </Section>
    </ScreenBody>
  );
};
