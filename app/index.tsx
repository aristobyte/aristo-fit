import { Redirect } from "expo-router";

export default function Home() {
  return <Redirect href={{ pathname: "/dashboard", params: {} }} />;
}

export { default as RootLayout } from "./_layout";
export { default as PlanScreen } from "./user/plan";
