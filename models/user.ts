export type LocalProfile = { displayName: string };
export type LocalProfileRow = { id: number; display_name: string };

export type UserModel = LocalProfile & {
  id: string;
  type: "user";
  imageURL: string;
};
