import { DailyLog, RecipeBrowser } from "@/components";

export default function Saved() {
  return (
    <DailyLog>
      <RecipeBrowser savedOnly />
    </DailyLog>
  );
}
