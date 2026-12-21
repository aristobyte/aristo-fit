type StringEnum = Readonly<Record<string, string>>;

export interface IConstants {
  readonly Energy: {
    readonly resting: Readonly<Record<string, number>>;
    readonly goals: Readonly<Record<string, { change: number; protein: number; sessions: number }>>;
    readonly vigorousLiftMet: number;
    readonly liftHalfIntensityPerMinute: number;
    readonly met: Readonly<Record<string, number>>;
    readonly speeds: readonly (readonly [number, number])[];
    readonly range: number;
  };
  readonly Screens: StringEnum;
  readonly PlanIds: StringEnum;
  readonly MetricKinds: StringEnum;
  readonly EntryKinds: StringEnum;
  readonly Nutrients: StringEnum;
  readonly Themes: StringEnum;
  readonly Colors: StringEnum;
  readonly Locales: StringEnum;
  readonly DEFAULT_LOCALE: string;
  readonly Fonts: StringEnum;
  readonly Company: StringEnum;
  readonly LOCAL_USER_ID: string;
  readonly LOCAL_PROFILE_ID: number;
  readonly DEFAULT_THEME: string;
  readonly DATABASE_NAME: string;
  readonly DAY_CHECK_INTERVAL: number;

  readonly MIN_TOUCH_SIZE: number;
  readonly CONTROL_HEIGHT: number;
  readonly CONTROL_RADIUS: number;
  readonly SCREEN_PADDING: number;
  readonly SECTION_GAP: number;
  readonly CARD_RADIUS: number;
  readonly CARD_PADDING: number;

  readonly HEADER_HEIGHT: number;
  readonly HEADER_ICON_SIZE: number;
  readonly HEADER_SIDE_PADDING: number;
  readonly HEADER_Z_INDEX: number;
  readonly BOTTOM_NAVIGATION_HEIGHT: number;
  readonly BOTTOM_NAVIGATION_PADDING: number;
  readonly BOTTOM_NAVIGATION_ICON_SIZE: number;
  readonly BOTTOM_NAVIGATION_Z_INDEX: number;

  readonly SHEET_SNAP_POINTS: readonly string[];
  readonly SHEET_MAX_INDEX: number;
  readonly SHEET_OPEN_INDEX: number;
  readonly SHEET_CLOSED_INDEX: number;
  readonly SHEET_BACKDROP_OPACITY: number;
  readonly SHEET_CORNER_RADIUS: number;
  readonly SHEET_MIN_BOTTOM_PADDING: number;

  readonly PICKER_MAX_HEIGHT: `${number}%`;
  readonly PICKER_ROW_HEIGHT: number;
  readonly PICKER_ROWS_ABOVE_SELECTION: number;
  readonly PICKER_VERTICAL_PADDING: number;
  readonly PICKER_OPEN_MS: number;
  readonly PICKER_CLOSE_MS: number;

  readonly ONBOARDING_SIDE_PADDING: number;
  readonly ONBOARDING_SLIDE_DISTANCE: number;
  readonly ONBOARDING_SLIDE_MS: number;
  readonly SWIPE_ACTIVATION_DISTANCE: number;
  readonly SWIPE_HORIZONTAL_RATIO: number;
  readonly SWIPE_PAGE_DISTANCE: number;

  readonly DISPLAY_NAME_MAX_LENGTH: number;
  readonly NOTES_MAX_LENGTH: number;
  readonly WORKOUT_PAGE_SIZE: number;
  readonly RECIPE_PAGE_SIZE: number;
  readonly LOG_NAME_MAX_LENGTH: number;
  readonly LOG_VALUE_MAX_LENGTH: number;
  readonly NUTRIENT_MAX_LENGTH: number;
}
