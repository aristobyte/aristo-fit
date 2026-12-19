import { useLocalSearchParams } from "expo-router";
import { DiscoverScreen } from "@/screens";
export default function Discover() {
  const { type, request } = useLocalSearchParams<{ type?: string; request?: string }>();
  return <DiscoverScreen key={request ?? type} initialType={type} />;
}
