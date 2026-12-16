import * as React from "react";
import { UserDataContext } from "@/context";

export function useUserData() {
  const context = React.useContext(UserDataContext);
  if (!context) throw new Error("UserDataProvider is required.");
  return context;
}
