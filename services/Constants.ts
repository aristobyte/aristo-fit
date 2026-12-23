import type { IConstants } from "./interfaces";

enum Screens {
  ADD = "add",
  DASHBOARD = "dashboard",
  DISCOVER = "discover",
  LOG = "log",
  WORKOUT = "workout",
  SETTINGS = "settings",
  USER = "user",
  LOG_EDITOR = "log-editor",
  REMOVE_LOG_ENTRY = "remove-log-entry",
}

enum PlanIds {
  FAT_LOSS = "fatLoss",
  MUSCLE_GAIN = "muscleGain",
  RECOMPOSITION = "recomposition",
  MAINTENANCE = "maintenance",
  ENDURANCE = "endurance",
}

enum MetricKinds {
  BUDGET = "budget",
  WEIGHT = "weight",
  WATER = "water",
  COFFEE = "coffee",
}

enum EntryKinds {
  EXERCISE = "exercise",
  BREAKFAST = "breakfast",
  MORNING_SNACK = "morningSnack",
  LUNCH = "lunch",
  AFTERNOON_SNACK = "afternoonSnack",
  DINNER = "dinner",
}

enum Nutrients {
  PROTEIN = "protein",
  CARBS = "carbs",
  FAT = "fat",
  FIBRE = "fibre",
}

enum Themes {
  DARK = "dark",
  LIGHT = "light",
}

enum Colors {
  TRANSPARENT = "transparent",
  BLACK = "#000000",
  BRONZE = "#c77740",
  SILVER = "#9caec2",
  PLATINUM = "#52bec9",
  INK = "#101318",
  CHARCOAL = "#231f20",
  WHITE = "#ffffff",

  CRIMSON = "#ed2236",
  SCARLET = "#ee412c",
  VERMILION = "#ee472a",
  FLAME = "#f05927",
  PERSIMMON = "#f37522",
  TANGERINE = "#f37723",
  ORANGE = "#f68c22",
  AMBER = "#f59320",
  GOLD = "#fbd30b",
  MINT = "#75dcbc",
  SKY = "#79caff",
  ROSE = "#ff94b5",
  VIOLET = "#bea5ff",
}

enum Locales {
  PL_PL = "pl-pl",
  EN_GB = "en-gb",
  ES_ES = "es-es",
  DE_DE = "de-de",
  RU_RU = "ru-ru",
}

enum Fonts {
  REGULAR = "400",
  SEMIBOLD = "600",
  THIN = "100",
}

export type Locale = Locales;

export const Constants = class Constants {
  static readonly Coffee = {
    sizes: [30, 60, 120, 150, 200, 250, 300, 350],
    milkShares: [30, 50, 70],
    defaultSize: 200,
    defaultMilkShare: 30,
    coffeeKcalPer100ml: 1,
    milkKcalPer100ml: 61,
    maxIcons: 5,
  } as const;
  static readonly Energy = {
    resting: { kg: 10, cm: 6.25, year: 5, male: 5, female: -161 },
    activity: { seated: 1.4, standing: 1.5, physical: 1.65 },
    goals: {
      fatLoss: { change: -0.12, protein: 1.6, sessions: 3 },
      recomposition: { change: -0.06, protein: 1.7, sessions: 3 },
      maintenance: { change: 0, protein: 1.4, sessions: 3 },
      muscleGain: { change: 0.07, protein: 1.8, sessions: 4 },
      endurance: { change: 0, protein: 1.5, sessions: 4 },
    },
    stepBonus: { low: 0, moderate: 0.04, high: 0.08, veryHigh: 0.12 },
    trainingBonus: 0.035,
    maxActivity: 1.95,
    range: 0.05,
    minBMI: 18.5,
    ageMin: 19,
    ageMax: 78,
    maxProteinShare: 0.3,
    waterLower: 1500,
    waterUpper: 3500,
    defaultMinutes: 45,
    sessionWeights: { stretch: 1, body: 2, cardio: 4, lift: 3 },
    enduranceWeight: 8,
    minimum: 1500,
    maximum: 5000,
    fatShare: 0.28,
    fibrePerThousand: 14,
    waterPerKg: 30,
    proteinKcal: 4,
    carbKcal: 4,
    fatKcal: 9,
    met: {
      lift: 3.5,
      body: 3.8,
      stretch: 2.3,
      bike: 6.8,
      row: 5,
      elliptical: 5,
      stairs: 9.3,
      cardio: 5,
      walk: 3.8,
      run: 8.5,
    },
    speeds: [
      [4, 2.8],
      [5.6, 3.8],
      [6.5, 4.8],
      [8, 6.5],
      [9.6, 8.5],
      [11.2, 9.3],
      [13, 11],
      [Infinity, 12],
    ],
    vigorousLiftMet: 6,
    liftHalfIntensityPerMinute: 3,
    secondsPerRep: 4,
    restSeconds: 90,
  } as const;

  static readonly Screens = Screens;
  static readonly PlanIds = PlanIds;
  static readonly MetricKinds = MetricKinds;
  static readonly EntryKinds = EntryKinds;
  static readonly Nutrients = Nutrients;
  static readonly Themes = Themes;
  static readonly Colors = Colors;
  static readonly Locales = Locales;
  static readonly DEFAULT_LOCALE = Locales.PL_PL;
  static readonly Fonts = Fonts;

  static readonly Company = {
    website: "https://aristobyte.com/",
    privacy: "https://aristobyte.com/compliance/privacy-policy",
    terms: "https://aristobyte.com/compliance/terms-and-conditions",
    support: "https://aristobyte.com/contact",
    email: "info@aristobyte.com",
  } as const;

  static readonly LOCAL_USER_ID = "local";
  static readonly LOCAL_PROFILE_ID = 1;
  static readonly DEFAULT_THEME = Themes.DARK;
  static readonly DATABASE_NAME = "aristo-fit-log.db";
  static readonly DAY_CHECK_INTERVAL = 30_000;

  static readonly MIN_TOUCH_SIZE = 48;
  static readonly CONTROL_HEIGHT = 48;
  static readonly CONTROL_RADIUS = 12;
  static readonly SCREEN_PADDING = 20;
  static readonly SECTION_GAP = 24;
  static readonly CARD_RADIUS = 18;
  static readonly CARD_PADDING = 18;

  static readonly HEADER_HEIGHT = 60;
  static readonly HEADER_ICON_SIZE = 24;
  static readonly HEADER_SIDE_PADDING = 10;
  static readonly HEADER_Z_INDEX = 999;
  static readonly BOTTOM_NAVIGATION_HEIGHT = 48;
  static readonly BOTTOM_NAVIGATION_PADDING = 6;
  static readonly BOTTOM_NAVIGATION_ICON_SIZE = 24;
  static readonly BOTTOM_NAVIGATION_Z_INDEX = 998;

  static readonly SHEET_SNAP_POINTS = ["52%", "92%"];
  static readonly SHEET_MAX_INDEX = Constants.SHEET_SNAP_POINTS.length - 1;
  static readonly SHEET_OPEN_INDEX = 0;
  static readonly SHEET_CLOSED_INDEX = -1;
  static readonly SHEET_BACKDROP_OPACITY = 0.56;
  static readonly SHEET_CORNER_RADIUS = 24;
  static readonly SHEET_MIN_BOTTOM_PADDING = 16;

  static readonly PICKER_MAX_HEIGHT = "78%";
  static readonly PICKER_ROW_HEIGHT = 52;
  static readonly PICKER_ROWS_ABOVE_SELECTION = 2;
  static readonly PICKER_VERTICAL_PADDING = 8;
  static readonly PICKER_OPEN_MS = 260;
  static readonly PICKER_CLOSE_MS = 200;

  static readonly ONBOARDING_SIDE_PADDING = 22;
  static readonly ONBOARDING_SLIDE_DISTANCE = 90;
  static readonly ONBOARDING_SLIDE_MS = 210;
  static readonly SWIPE_ACTIVATION_DISTANCE = 16;
  static readonly SWIPE_HORIZONTAL_RATIO = 2;
  static readonly SWIPE_PAGE_DISTANCE = 45;

  static readonly DISPLAY_NAME_MAX_LENGTH = 60;
  static readonly WORKOUT_PAGE_SIZE = 12;
  static readonly NOTES_MAX_LENGTH = 1500;
  static readonly RECIPE_PAGE_SIZE = 16;
  static readonly LOG_NAME_MAX_LENGTH = 100;
  static readonly LOG_VALUE_MAX_LENGTH = 10;
  static readonly NUTRIENT_MAX_LENGTH = 7;
} satisfies IConstants;
