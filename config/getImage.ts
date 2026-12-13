import { ImageSourcePropType } from "react-native";

export const getImage = (key: string) =>
  (
    ({
      logo: require(`@/assets/images/logo.png`),
      user: require(`@/assets/images/user.png`),
    }) as unknown as { [key: string]: ImageSourcePropType }
  )[key];
