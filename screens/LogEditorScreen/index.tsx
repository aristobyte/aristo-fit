import { LogEntryForm } from "@/components";
import type { LogSheetScreenProps } from "@/config";

export function LogEditorScreen({
  form,
  dismiss,
  toggleConfirmation,
}: LogSheetScreenProps) {
  return (
    <LogEntryForm
      form={form}
      dismiss={dismiss}
      confirmRemoval={toggleConfirmation}
    />
  );
}
