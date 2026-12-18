import type { Profile } from "@/types";

export interface IProfileService {
  readProfileName(): Promise<string>;
  saveProfileName(name: string): Promise<void>;
  readSelection(): Promise<Profile | null | undefined>;
  saveSelection(selection: Profile | null): Promise<void>;
  upgradeProfile(profile: Profile): Profile;
}
