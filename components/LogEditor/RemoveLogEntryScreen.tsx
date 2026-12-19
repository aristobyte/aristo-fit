import type { LogSheetScreenProps } from "@/types";
import { RemoveEntryPanel } from "./index";

export const RemoveLogEntryScreen = ({
  form,
  dismiss,
  directRemoval,
  toggleConfirmation,
}: LogSheetScreenProps) => {
  return (
    <RemoveEntryPanel
      form={form}
      dismiss={dismiss}
      cancel={directRemoval ? dismiss : toggleConfirmation}
    />
  );
};
