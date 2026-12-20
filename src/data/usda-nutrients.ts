import { PENDING_VERIFICATION, type LabAmount } from "@/lib/fda-reference";
import {
  roundCalciumMg,
  roundCalories,
  roundIronMg,
  roundPotassiumMg,
  roundVitaminDMcg,
  scalePer100gToServing,
} from "@/lib/fda-reference";

/**
 * USDA FoodData Central values for Vitamin D, Calcium, Iron, and Potassium.
 *
 * Source downloads (queried December 2026 for this site):
 * - Foundation Foods CSV: FoodData_Central_foundation_food_csv_2024-10-31
 * - SR Legacy CSV: FoodData_Central_sr_legacy_food_csv_2018-04
 *
 * Prefer Foundation raw fruit when available; otherwise SR Legacy raw fruit.
 * `null` means the nutrient row was absent in that FDC entry (not reported).
 * A numeric `0` means USDA reported zero.
 *
 * Owner confirmation: every flavor is only fruit (nothing added). Lemonade is
 * mapped to lemon fruit. No multi-fruit blends are specified in the lineup;
 * if a blend were unspecified, equal parts by weight would be assumed.
 *
 * Banana calories use Energy (kcal, nutrient 208) from the same Foundation
 * entry already mapped for minerals. That kcal value was absent from the
 * original mineral transcription; it was read from the public FDC Foundation
 * CSV downloads named above (queried December 2026).
 */

export const USDA_SERVING_GRAMS = 90;

export type UsdaMicronutrientKey =
  | "vitaminDMcg"
  | "calciumMg"
  | "ironMg"
  | "potassiumMg";

/** Per-100 g amounts; null = not reported in the FDC entry. */
export type UsdaPer100g = {
  vitaminDMcg: number | null;
  calciumMg: number | null;
  ironMg: number | null;
  potassiumMg: number | null;
};

export type UsdaFoodEntry = {
  fdcId: number;
  description: string;
  dataType: "foundation" | "sr_legacy";
  per100g: UsdaPer100g;
  citation: string;
};

export type UsdaFlavorMinerals = {
  /** Fruit key(s) used; single fruit unless equal-parts blend. */
  foods: UsdaFoodEntry[];
  /** Equal-parts-by-weight mean of foods[].per100g (null if any component missing that nutrient). */
  per100g: UsdaPer100g;
  assumptionNotes: string[];
};

const FOUNDATION_DOWNLOAD =
  "USDA FoodData Central Foundation Foods CSV download FoodData_Central_foundation_food_csv_2024-10-31";
const SR_LEGACY_DOWNLOAD =
  "USDA FoodData Central SR Legacy CSV download FoodData_Central_sr_legacy_food_csv_2018-04";

function entry(
  fdcId: number,
  description: string,
  dataType: "foundation" | "sr_legacy",
  per100g: UsdaPer100g,
): UsdaFoodEntry {
  const download = dataType === "foundation" ? FOUNDATION_DOWNLOAD : SR_LEGACY_DOWNLOAD;
  return {
    fdcId,
    description,
    dataType,
    per100g,
    citation: `${download}; FDC ID ${fdcId} — ${description}.`,
  };
}

function meanPer100g(foods: UsdaFoodEntry[]): UsdaPer100g {
  const keys: UsdaMicronutrientKey[] = [
    "vitaminDMcg",
    "calciumMg",
    "ironMg",
    "potassiumMg",
  ];
  const out = {} as UsdaPer100g;
  for (const key of keys) {
    const values = foods.map((f) => f.per100g[key]);
    if (values.some((v) => v === null)) {
      out[key] = null;
    } else {
      const nums = values as number[];
      out[key] = nums.reduce((a, b) => a + b, 0) / nums.length;
    }
  }
  return out;
}

function flavorMinerals(
  foods: UsdaFoodEntry[],
  assumptionNotes: string[] = [],
): UsdaFlavorMinerals {
  return {
    foods,
    per100g: meanPer100g(foods),
    assumptionNotes,
  };
}

/**
 * Per-flavor USDA fruit mapping (one fruit each; lemonade → lemon).
 * Values transcribed from the FDC CSV downloads named in each citation.
 */
export const USDA_FLAVOR_MINERALS: Record<string, UsdaFlavorMinerals> = {
  apricot: flavorMinerals([
    entry(2710815, "Apricot, with skin, raw", "foundation", {
      vitaminDMcg: null,
      calciumMg: 11.59,
      ironMg: 0.1634,
      potassiumMg: 231.4,
    }),
  ]),
  mango: flavorMinerals([
    entry(2710833, "Mango, Tommy Atkins, peeled, raw", "foundation", {
      vitaminDMcg: null,
      calciumMg: 12.4,
      ironMg: 0.0,
      potassiumMg: 165.0,
    }),
  ]),
  pineapple: flavorMinerals([
    entry(2346398, "Pineapple, raw", "foundation", {
      vitaminDMcg: null,
      calciumMg: 12.5,
      ironMg: 0.054,
      potassiumMg: 137.1,
    }),
  ]),
  banana: flavorMinerals([
    entry(1105314, "Bananas, ripe and slightly ripe, raw", "foundation", {
      vitaminDMcg: null,
      calciumMg: 5.0,
      ironMg: 0.0,
      potassiumMg: 326.0,
    }),
  ]),
  raisin: flavorMinerals([
    entry(
      168165,
      "Raisins, dark, seedless (Includes foods for USDA's Food Distribution Program)",
      "sr_legacy",
      {
        vitaminDMcg: 0.0,
        calciumMg: 62.0,
        ironMg: 1.79,
        potassiumMg: 744.0,
      },
    ),
  ]),
  strawberry: flavorMinerals([
    entry(2346409, "Strawberries, raw", "foundation", {
      vitaminDMcg: null,
      calciumMg: 16.9,
      ironMg: 0.255,
      potassiumMg: 160.7,
    }),
  ]),
  lemonade: flavorMinerals(
    [
      entry(167746, "Lemons, raw, without peel", "sr_legacy", {
        vitaminDMcg: 0.0,
        calciumMg: 26.0,
        ironMg: 0.6,
        potassiumMg: 138.0,
      }),
    ],
    [
      "Lemonade flavor mapped to lemon fruit only (owner confirmation: only fruit, nothing added).",
    ],
  ),
  blueberry: flavorMinerals([
    entry(2346411, "Blueberries, raw", "foundation", {
      vitaminDMcg: null,
      calciumMg: 11.69,
      ironMg: 0.3398,
      potassiumMg: 85.64,
    }),
  ]),
  grapefruit: flavorMinerals([
    entry(174673, "Grapefruit, raw, pink and red, all areas", "sr_legacy", {
      vitaminDMcg: 0.0,
      calciumMg: 22.0,
      ironMg: 0.08,
      potassiumMg: 135.0,
    }),
  ]),
  apple: flavorMinerals([
    entry(
      171688,
      "Apples, raw, with skin (Includes foods for USDA's Food Distribution Program)",
      "sr_legacy",
      {
        vitaminDMcg: 0.0,
        calciumMg: 6.0,
        ironMg: 0.12,
        potassiumMg: 107.0,
      },
    ),
  ]),
  orange: flavorMinerals([
    entry(746771, "Oranges, raw, navels", "foundation", {
      vitaminDMcg: null,
      calciumMg: 43.0,
      ironMg: 0.33,
      potassiumMg: 166.0,
    }),
  ]),
  cantaloupe: flavorMinerals([
    entry(746770, "Melons, cantaloupe, raw", "foundation", {
      vitaminDMcg: null,
      calciumMg: 9.0,
      ironMg: 0.38,
      potassiumMg: 157.0,
    }),
  ]),
};

export type UsdaServingMinerals = {
  vitaminDMcg: LabAmount;
  calciumMg: LabAmount;
  ironMg: LabAmount;
  potassiumMg: LabAmount;
};

function amountOrPending(
  per100: number | null,
  round: (n: number) => number,
): LabAmount {
  if (per100 === null) return PENDING_VERIFICATION;
  const scaled = scalePer100gToServing(per100, USDA_SERVING_GRAMS);
  return round(scaled);
}

/** FDA-rounded per-serving minerals for a flavor slug (90 g fruit serving). */
export function servingMineralsForFlavor(slug: string): UsdaServingMinerals {
  const data = USDA_FLAVOR_MINERALS[slug];
  if (!data) {
    return {
      vitaminDMcg: PENDING_VERIFICATION,
      calciumMg: PENDING_VERIFICATION,
      ironMg: PENDING_VERIFICATION,
      potassiumMg: PENDING_VERIFICATION,
    };
  }
  const p = data.per100g;
  return {
    vitaminDMcg: amountOrPending(p.vitaminDMcg, roundVitaminDMcg),
    calciumMg: amountOrPending(p.calciumMg, roundCalciumMg),
    ironMg: amountOrPending(p.ironMg, roundIronMg),
    potassiumMg: amountOrPending(p.potassiumMg, roundPotassiumMg),
  };
}

export const USDA_CALCULATED_NOTE = "calculated from USDA data" as const;

/** Foundation banana entry already used for USDA mineral calculations. */
export const USDA_BANANA_FDC_ID = 1105314;

/**
 * Energy (kcal) per 100 g for FDC ID 1105314, nutrient 208.
 * Transcribed from USDA FoodData Central Foundation Foods CSV downloads
 * FoodData_Central_foundation_food_csv_2024-10-31 and confirmed in
 * FoodData_Central_foundation_food_csv_2025-12-18.
 */
export const USDA_BANANA_ENERGY_KCAL_PER_100G = 97.0;

/** FDA-rounded Banana calories for the 90 g fruit serving. */
export function servingCaloriesForBanana(): number {
  const scaled = scalePer100gToServing(
    USDA_BANANA_ENERGY_KCAL_PER_100G,
    USDA_SERVING_GRAMS,
  );
  return roundCalories(scaled);
}
