import type { LogSheetScreenProps } from "@/types";
import { LogEntryForm } from "./index";

export const LogEditorScreen = ({ form, dismiss, toggleConfirmation }: LogSheetScreenProps) => {
  return <LogEntryForm form={form} dismiss={dismiss} confirmRemoval={toggleConfirmation} />;
};
