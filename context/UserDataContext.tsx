import * as React from "react";

import { readProfileName, saveProfileName } from "@/data/profileStorage";

import type { UserModel } from "../models/user";

const defaultUser: UserModel = {
  id: "",
  type: "user",
  displayName: "",
  imageURL: "",
};

export async function getUser(): Promise<UserModel> {
  const displayName = await readProfileName();
  return { ...defaultUser, id: "local", displayName };
}

type UserContext = {
  userData: UserModel;
  ready: boolean;
  error: boolean;
  reload: () => void;
  updateDisplayName: (name: string) => Promise<void>;
};

export const UserDataContext = React.createContext<UserContext | null>(null);

export function UserDataProvider({ children }: { children: React.ReactNode }) {
  const [userData, setUserData] = React.useState(defaultUser);
  const [ready, setReady] = React.useState(false);
  const [error, setError] = React.useState(false);
  const reload = React.useCallback(() => {
    setError(false);
    void getUser().then(
      (user) => {
        setUserData(user);
        setReady(true);
      },
      () => setError(true),
    );
  }, []);

  React.useEffect(() => {
    reload();
  }, [reload]);

  async function updateDisplayName(name: string) {
    await saveProfileName(name);
    setUserData((user) => ({ ...user, displayName: name }));
  }

  return (
    <UserDataContext.Provider
      value={{ userData, ready, error, reload, updateDisplayName }}
    >
      {children}
    </UserDataContext.Provider>
  );
}
