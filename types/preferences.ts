import type { RecentFood } from "./log";
export type Template = RecentFood & { key: string; notes: string };
export type Preferences = {
  tabLabels: boolean;
  hideWeight: boolean;
  hideActivity: boolean;
  litres: boolean;
  compact: boolean;
  quick: boolean;
  templates: Template[];
  workouts: string[];
  favourites: string[];
  shopping: string[];
  rating: number;
};
