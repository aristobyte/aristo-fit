import { View, Text, Pressable, Image } from "react-native";
import { styles } from "./styles";
import { Icons } from "@/icons";
import { Colors, getImage } from "@/config";
import { Button } from "../ui";

export const UserWidget = () => {
  const onSwitchToLifetimePress = () => {};
  const onEditProfilePress = () => {};

  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <View>
          <Text style={styles.title}>David Hunanyan</Text>
          <Text style={styles.subtitle}>Premium Member</Text>
          <View style={styles.description}>
            <Text style={styles.descriptionText}>
              <Icons.Fire size={18} color={Colors.TINT} />
            </Text>
            <Text style={styles.descriptionText}>5 day streak</Text>
          </View>
          {/* TODO: @LINK - add achievements route and create there a list of
        achievements user can unlock */}
          <Pressable>
            <View style={styles.description}>
              <Text style={styles.descriptionText}>
                <Icons.Medal size={18} color={Colors.TINT} />
              </Text>
              <Text style={styles.descriptionText}>19 achievments</Text>
              <Text style={styles.descriptionText}>
                <Icons.ArrowRight size={18} color={Colors.GREY} />
              </Text>
            </View>
          </Pressable>
        </View>
        <View style={styles.profile}>
          <Image style={styles.profileImg} source={getImage("user")} />
        </View>
      </View>

      <View style={styles.pressables}>
        <Button appearance="solid" onPress={onSwitchToLifetimePress}>
          Switch to Lifetime
        </Button>
        <Button appearance="outline" onPress={onEditProfilePress}>
          Edit Profile
        </Button>
      </View>
    </View>
  );
};
