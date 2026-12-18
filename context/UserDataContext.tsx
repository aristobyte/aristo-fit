import type { UserModel } from "@/types";
import * as React from "react";

import { Utils, ProfileService } from "@/services";

const defaultUser: UserModel = {
  id: "",
  type: "user",
  displayName: "",
  imageURL: "",
};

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
  const reload = React.useCallback(async function reload() {
    setError(false);
    try {
      const displayName = await ProfileService.readProfileName();
      setUserData(Utils.localUser(displayName));
      setReady(true);
    } catch {
      setError(true);
    }
  }, []);

  React.useEffect(
    function () {
      void reload();
    },
    [reload],
  );

  async function updateDisplayName(name: string) {
    await ProfileService.saveProfileName(name);
    setUserData(function (user) {
      return { ...user, displayName: name };
    });
  }

  return (
    <UserDataContext.Provider value={{ userData, ready, error, reload, updateDisplayName }}>
      {children}
    </UserDataContext.Provider>
  );
}
