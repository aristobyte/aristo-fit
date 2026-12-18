export interface PreferenceRow {
  key: string;
  value: string;
}

export type PreferenceValueRow = Pick<PreferenceRow, "value">;
