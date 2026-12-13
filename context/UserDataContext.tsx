import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { readProfileName, saveProfileName } from "@/data/profileStorage";

export type UserModel = {
  id: string;
  type: "user";
  displayName: string;
  imageURL: string;
};

const defaultUser: UserModel = { id: "", type: "user", displayName: "", imageURL: "" };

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

export const UserDataContext = createContext<UserContext | null>(null);

export function UserDataProvider({ children }: { children: ReactNode }) {
  const [userData, setUserData] = useState(defaultUser);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const reload = useCallback(() => {
    setError(false);
    void getUser().then(
      (user) => {
        setUserData(user);
        setReady(true);
      },
      () => setError(true),
    );
  }, []);

  useEffect(() => { reload(); }, [reload]);

  async function updateDisplayName(name: string) {
    await saveProfileName(name);
    setUserData((user) => ({ ...user, displayName: name }));
  }

  return (
    <UserDataContext.Provider value={{ userData, ready, error, reload, updateDisplayName }}>
      {children}
    </UserDataContext.Provider>
  );
}

export function useUserData() {
  const context = useContext(UserDataContext);
  if (!context) throw new Error("UserDataProvider is required.");
  return context;
}
