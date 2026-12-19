import { AddFoodSection, DailyLog, CreateWorkout, MyTemplates, Section } from "@/components";
import { useContent } from "@/hooks";
export const AddScreen = () => {
  const { training } = useContent();
  return (
    <DailyLog>
      <AddFoodSection />
      <Section title={training.activity}>
        <CreateWorkout />
      </Section>
      <MyTemplates />
    </DailyLog>
  );
};
