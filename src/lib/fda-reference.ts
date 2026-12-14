/**
 * FDA Nutrition Facts reference values and declaration helpers (ages 4+).
 *
 * Regulatory basis (verified December 2026 review):
 * - 21 CFR 101.9(c)(8)–(9) — % Daily Value and DRV/RDI tables
 * - FDA Daily Value table: https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels
 * - FDA "What's on the Nutrition Facts Label" — mandatory nutrients, added sugars, footnote
 * - FDA Small Entity Compliance Guide (label revision) — DRV/RDI figures for ages 4+
 *
 * Rounding follows 21 CFR 101.9(c) declaration intervals (calories, fats, sodium, etc.).
 */

/** Daily Values for adults and children ages 4 and older (general food supply). */
export const FDA_DAILY_VALUES_AGES_4_PLUS = {
  totalFatG: 78,
  saturatedFatG: 20,
  cholesterolMg: 300,
  sodiumMg: 2300,
  totalCarbohydrateG: 275,
  dietaryFiberG: 28,
  addedSugarsG: 50,
  proteinG: 50,
  vitaminDMcg: 20,
  calciumMg: 1300,
  ironMg: 18,
  potassiumMg: 4700,
} as const;

export type FdaDailyValueKey = keyof typeof FDA_DAILY_VALUES_AGES_4_PLUS;

export const FDA_DV_FOOTNOTE =
  "*The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.";

/** Internal metadata carried with every presented panel. */
export type NutritionLabelMetadata = {
  laboratoryAnalysisDate: string;
  nutritionLabelingStandard: "2026-fda-format";
  calculationDate: string;
  nutrientSource: "historical-laboratory-transcript";
  verificationStatus: "pending-formulation-verification";
  servingSize: string;
  servingGrams: number;
  formulationVersion: string;
  lab: string;
  reportNumber: string;
  /**
   * Product category / RACC: laboratory serving was 1/2 cup (90 g).
   * Reference amount for frozen desserts must be confirmed against 21 CFR 101.12
   * before commercial labeling.
   */
  productCategoryNote: string;
};

export const PENDING_VERIFICATION = "pending verification" as const;

/** Numeric amount from lab, historical less-than marker, missing, or pending verification. */
export type LabAmount = number | "<1" | null | typeof PENDING_VERIFICATION;

export function isPending(
  value: LabAmount | undefined,
): value is typeof PENDING_VERIFICATION {
  return value === PENDING_VERIFICATION;
}

export function isMissing(value: LabAmount | undefined): value is null {
  return value === null;
}

/** Round calories per 21 CFR 101.9(c)(1). */
export function roundCalories(calories: number): number {
  if (calories < 5) return 0;
  if (calories <= 50) return Math.round(calories / 5) * 5;
  return Math.round(calories / 10) * 10;
}

/** Round fat/saturated fat (grams) per 21 CFR 101.9(c)(2). */
export function roundFatGrams(grams: number): number {
  if (grams < 0.5) return 0;
  if (grams < 5) return Math.round(grams * 2) / 2;
  return Math.round(grams);
}

/** Round cholesterol (mg) per 21 CFR 101.9(c)(3). */
export function roundCholesterolMg(mg: number): number {
  if (mg < 2) return 0;
  if (mg <= 5) return 5;
  return Math.round(mg / 5) * 5;
}

/** Round sodium (mg) per 21 CFR 101.9(c)(4). */
export function roundSodiumMg(mg: number): number {
  if (mg < 5) return 0;
  if (mg <= 140) return Math.round(mg / 5) * 5;
  return Math.round(mg / 10) * 10;
}

/** Round carbohydrate, fiber, sugars, protein (grams) per 21 CFR 101.9(c)(5)–(7). */
export function roundCarbOrProteinGrams(grams: number): number {
  if (grams < 0.5) return 0;
  return Math.round(grams);
}

/**
 * Scale a per-100 g nutrient amount to a serving by weight.
 * Example: 90 g serving → amount * 90 / 100.
 */
export function scalePer100gToServing(per100g: number, servingGrams: number): number {
  return (per100g * servingGrams) / 100;
}

/**
 * Vitamin D (mcg) — FDA guidance recommended increment: nearest 0.1 mcg
 * (RDI 20 mcg; see FDA Q&A on quantitative vitamin/mineral amounts, Dec 2019).
 */
export function roundVitaminDMcg(mcg: number): number {
  return Math.round(mcg * 10) / 10;
}

/**
 * Calcium (mg) — FDA guidance recommended increment: nearest 10 mg (RDI 1,300 mg).
 */
export function roundCalciumMg(mg: number): number {
  return Math.round(mg / 10) * 10;
}

/**
 * Iron (mg) — FDA guidance recommended increment: nearest 0.1 mg (RDI 18 mg).
 */
export function roundIronMg(mg: number): number {
  return Math.round(mg * 10) / 10;
}

/**
 * Potassium (mg) — FDA guidance recommended increment: nearest 10 mg (RDI 4,700 mg).
 */
export function roundPotassiumMg(mg: number): number {
  return Math.round(mg / 10) * 10;
}

/**
 * %DV to nearest whole percent (21 CFR 101.9(c)(8) for general nutrients / calories context).
 * Returns null when amount is not a finite number (missing or pending).
 */
export function percentDailyValue(
  amount: number | null | undefined,
  dailyValue: number,
): number | null {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) return null;
  if (dailyValue <= 0) return null;
  return Math.round((amount / dailyValue) * 100);
}

/**
 * %DV for vitamins and minerals per 21 CFR 101.9(c)(8)(iii):
 * nearest 2% up to and including 10%, nearest 5% above 10% through 50%,
 * nearest 10% above 50%.
 */
export function percentDailyValueVitaminsMinerals(
  amount: number | null | undefined,
  dailyValue: number,
): number | null {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) return null;
  if (dailyValue <= 0) return null;
  const pct = (amount / dailyValue) * 100;
  if (pct <= 10) return Math.round(pct / 2) * 2;
  if (pct <= 50) return Math.round(pct / 5) * 5;
  return Math.round(pct / 10) * 10;
}

export function formatPercentDv(dv: number | null): string | undefined {
  if (dv === null) return undefined;
  return `${dv}%`;
}

/** Format a declared amount for the panel; never fabricates zeros for unknowns. */
export function formatDeclaredAmount(
  amount: LabAmount,
  unit: string,
): string {
  if (isPending(amount)) return PENDING_VERIFICATION;
  if (isMissing(amount)) return "\u2014";
  if (amount === "<1") return `<1${unit}`;
  if (typeof amount === "number") {
    return `${amount}${unit}`;
  }
  return "\u2014";
}

/** Convert lab fiber/sugars/protein that use "<1" to a numeric value for %DV only when explicitly "<1". */
export function labAmountAsNumber(amount: LabAmount): number | null {
  if (isPending(amount) || isMissing(amount)) return null;
  if (amount === "<1") return 0.5;
  if (typeof amount === "number") return amount;
  return null;
}