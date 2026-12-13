import * as React from "react";

export type UserModel = {
  id: string;
  type: "user";
  displayName: string;
  imageURL: string;
};

export const getUser = async (): Promise<UserModel> => {
  try {
    // TODO: @DATA
    return {} as UserModel;
  } catch (error) {
    console.error("Error getting user data", error);
    throw error;
  }
};

export type UserDataProviderPropsType = {
  children: React.ReactNode;
};

export type UserContextType = {
  userData: UserModel;
};

const defaultUserData: UserModel = {
  id: "",
  type: "user",
  displayName: "",
  imageURL: "",
};

export const UserDataContext = React.createContext<UserContextType>({
  userData: defaultUserData,
});

export const UserDataProvider = ({ children }: UserDataProviderPropsType) => {
  const [userData, setUserData] = React.useState<UserModel>(defaultUserData);

  React.useEffect(() => {
    (async () => {
      try {
        const user = await getUser();
        setUserData(user);
      } catch (error) {
        console.error("ERROR: ", error);
      }
    })();
  }, []);

  return (
    <UserDataContext.Provider value={{ userData }}>
      {children}
    </UserDataContext.Provider>
  );
};

export const useUserData = (): UserContextType => {
  const context = React.useContext(UserDataContext);
  if (context === null) {
    throw new Error('Failed to access userData context: "context" is null');
  }

  return context;
};
