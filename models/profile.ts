export interface LocalProfileRow {
  id: number;
  display_name: string;
}

export interface OnboardingRow {
  profile_id: number;
  selection: string | null;
}

export type SelectionRow = Pick<OnboardingRow, "selection">;
