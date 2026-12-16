import { RemoveEntryPanel } from "@/components";
import type { LogSheetScreenProps } from "@/config";

export function RemoveLogEntryScreen({
  form,
  dismiss,
  toggleConfirmation,
}: LogSheetScreenProps) {
  return (
    <RemoveEntryPanel
      form={form}
      dismiss={dismiss}
      cancel={toggleConfirmation}
    />
  );
}
