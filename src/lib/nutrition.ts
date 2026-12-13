import type { Amount, Flavor } from "@/data/flavors";
import { flavors } from "@/data/flavors";
import type { FactStat } from "@/data/facts";
import { percentDailyValue, roundCalories, roundSodiumMg } from "@/lib/fda-reference";
import { FDA_DAILY_VALUES_AGES_4_PLUS } from "@/lib/fda-reference";

/** Format a possibly-missing Nutrition Facts value. Missing -> em dash. */
export function fmtAmount(amount: Amount, unit = ""): string {
  if (amount === null) return "\u2014";
  if (amount === "pending verification") return "pending verification";
  return `${amount}${unit}`;
}

/** Format a % Daily Value. */
export function fmtDv(dv: number): string {
  return `${dv}%`;
}

export type NutritionSnapshot = {
  flavorCount: number;
  calorieMin: number;
  calorieMax: number;
  flavorsMissingCalories: string[];
  allZeroFat: boolean;
  allZeroSaturatedFat: boolean;
  allZeroTransFat: boolean;
  allZeroCholesterol: boolean;
  sodiumMin: number;
  sodiumMax: number;
  servingSize: string;
  servingGrams: number;
  lab: string;
  reportNumber: string;
  reportDate: string;
  labelingStandard: string;
};

/** Aggregate historical lab values; %DVs on panels are recalculated to 2026 FDA DVs. */
export function getNutritionSnapshot(list: Flavor[] = flavors): NutritionSnapshot {
  const calorieValues = list
    .map((flavor) => flavor.nutrition.calories)
    .filter((calories): calories is number => typeof calories === "number");
  const first = list[0]?.nutrition;

  return {
    flavorCount: list.length,
    calorieMin: calorieValues.length ? Math.min(...calorieValues) : 0,
    calorieMax: calorieValues.length ? Math.max(...calorieValues) : 0,
    flavorsMissingCalories: list
      .filter((flavor) => flavor.nutrition.calories === null)
      .map((flavor) => flavor.name),
    allZeroFat: list.length > 0 && list.every((flavor) => flavor.nutrition.totalFatG === 0),
    allZeroSaturatedFat:
      list.length > 0 && list.every((flavor) => flavor.nutrition.saturatedFatG === 0),
    allZeroTransFat:
      list.length > 0 && list.every((flavor) => flavor.nutrition.transFatG === 0),
    allZeroCholesterol:
      list.length > 0 && list.every((flavor) => flavor.nutrition.cholesterolMg === 0),
    sodiumMin: list.length ? Math.min(...list.map((flavor) => flavor.nutrition.sodiumMg)) : 0,
    sodiumMax: list.length ? Math.max(...list.map((flavor) => flavor.nutrition.sodiumMg)) : 0,
    servingSize: first?.servingSize ?? "",
    servingGrams: first?.servingGrams ?? 0,
    lab: first?.lab ?? "",
    reportNumber: first?.reportNumber ?? "",
    reportDate: first?.reportDate ?? "",
    labelingStandard: first?.metadata.nutritionLabelingStandard ?? "2026-fda-format",
  };
}

/** Scannable nutrition figures for product and homepage teasers. */
export function getNutritionGlanceStats(list: Flavor[] = flavors): FactStat[] {
  const snapshot = getNutritionSnapshot(list);
  const missing =
    snapshot.flavorsMissingCalories.length > 0
      ? `${snapshot.flavorsMissingCalories.join(", ")} left blank`
      : "Historical lab range";

  const sodiumDvMin = percentDailyValue(
    roundSodiumMg(snapshot.sodiumMin),
    FDA_DAILY_VALUES_AGES_4_PLUS.sodiumMg,
  );
  const sodiumDvMax = percentDailyValue(
    roundSodiumMg(snapshot.sodiumMax),
    FDA_DAILY_VALUES_AGES_4_PLUS.sodiumMg,
  );

  return [
    {
      value: snapshot.allZeroFat ? "0g" : "See panels",
      label: "Total fat",
      note: `All ${snapshot.flavorCount} flavors, historical lab data (2026 FDA %DV)`,
    },
    {
      value: snapshot.allZeroCholesterol ? "0mg" : "See panels",
      label: "Cholesterol",
      note: `All ${snapshot.flavorCount} flavors, historical laboratory transcript`,
    },
    {
      value: `${snapshot.calorieMin}–${snapshot.calorieMax}`,
      label: "Calories per 4 oz",
      note: missing,
    },
    {
      value: `${snapshot.sodiumMin}–${snapshot.sodiumMax}mg`,
      label: "Sodium",
      note:
        sodiumDvMin !== null && sodiumDvMax !== null
          ? `${sodiumDvMin}–${sodiumDvMax}% DV (2026 FDA reference)`
          : `Range across ${snapshot.flavorCount} flavors`,
    },
  ];
}

/** Recalculate rounded calories for a flavor (2026 declaration rules). */
export function declaredCalories(calories: Amount): number | null {
  if (calories === null || calories === "pending verification") return null;
  if (typeof calories !== "number") return null;
  return roundCalories(calories);
}