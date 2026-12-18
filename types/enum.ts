export type EnumValue<T extends Record<string, string>> = `${T[keyof T]}`;
