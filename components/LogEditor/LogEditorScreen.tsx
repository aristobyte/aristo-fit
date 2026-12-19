import type { LogSheetScreenProps } from "@/types";
import { EntryChooser } from "./EntryChooser";
import { LogEntryForm } from "./index";

export const LogEditorScreen = ({
  form,
  dismiss,
  toggleConfirmation,
  chooser,
  open,
  afterClose,
}: LogSheetScreenProps) => {
  if (chooser)
    return (
      <EntryChooser
        kind={chooser}
        open={open}
        leave={(action) => {
          afterClose(action);
          dismiss();
        }}
      />
    );
  return <LogEntryForm form={form} dismiss={dismiss} confirmRemoval={toggleConfirmation} />;
};
