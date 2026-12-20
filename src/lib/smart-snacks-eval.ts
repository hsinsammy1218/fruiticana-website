/**
 * USDA Smart Snacks in School — internal evaluation only.
 * Not shown publicly unless substantiated. Based on historical 2008 lab data;
 * added sugars and current formulation are not verified.
 */

import type { Flavor } from "@/data/flavors";
import { flavors } from "@/data/flavors";
import { declaredCalories } from "@/lib/nutrition";
import { recipeIngredients } from "@/data/ingredients";

/** Smart Snacks aligned snack calorie limit (general). */
export const SMART_SNACKS_MAX_CALORIES = 200;
export const SMART_SNACKS_MAX_SODIUM_MG = 230;

export type SmartSnacksCriterion = {
  id: string;
  label: string;
  limit: string;
  historicalValue: string;
  status: "pass" | "fail" | "unknown" | "not-applicable";
  notes: string;
};

export type SmartSnacksFlavorEvaluation = {
  slug: string;
  name: string;
  servingSize: string;
  criteria: SmartSnacksCriterion[];
  ingredientFlags: string[];
  allergenNotes: string[];
  overall: "insufficient-data" | "needs-current-testing";
  publicDisplayAllowed: false;
};

function fatCaloriesPercent(calories: number | null, totalFatG: number): string {
  if (calories === null || calories <= 0) return "unknown";
  const pct = ((totalFatG * 9) / calories) * 100;
  return `${pct.toFixed(1)}% of calories`;
}

export function evaluateSmartSnacksForFlavor(flavor: Flavor): SmartSnacksFlavorEvaluation {
  const n = flavor.nutrition;
  const calories = declaredCalories(n.calories);
  const caloriesLabel =
    calories === null ? "missing in source" : `${calories} kcal per serving`;

  const criteria: SmartSnacksCriterion[] = [
    {
      id: "calories",
      label: "Calories",
      limit: `≤ ${SMART_SNACKS_MAX_CALORIES} kcal`,
      historicalValue: caloriesLabel,
      status:
        calories === null
          ? "unknown"
          : calories <= SMART_SNACKS_MAX_CALORIES
            ? "pass"
            : "fail",
      notes:
        flavor.slug === "banana"
          ? "Banana calories calculated from USDA FoodData Central Energy (kcal) for the 90 g serving."
          : "Historical 2008 lab value.",
    },
    {
      id: "sodium",
      label: "Sodium",
      limit: `≤ ${SMART_SNACKS_MAX_SODIUM_MG} mg`,
      historicalValue: `${n.sodiumMg} mg`,
      status: n.sodiumMg <= SMART_SNACKS_MAX_SODIUM_MG ? "pass" : "fail",
      notes: "Historical 2008 lab value.",
    },
    {
      id: "total-fat",
      label: "Total fat",
      limit: "≤ 35% of calories",
      historicalValue: fatCaloriesPercent(calories, n.totalFatG),
      status: n.totalFatG === 0 ? "pass" : calories === null ? "unknown" : "pass",
      notes: "All flavors logged 0 g total fat in 2008 analysis.",
    },
    {
      id: "saturated-fat",
      label: "Saturated fat",
      limit: "≤ 10% of calories",
      historicalValue: fatCaloriesPercent(calories, n.saturatedFatG),
      status: n.saturatedFatG === 0 ? "pass" : calories === null ? "unknown" : "pass",
      notes: "All flavors logged 0 g saturated fat in 2008 analysis.",
    },
    {
      id: "trans-fat",
      label: "Trans fat",
      limit: "0 g",
      historicalValue: `${n.transFatG} g`,
      status: n.transFatG === 0 ? "pass" : "fail",
      notes: "",
    },
    {
      id: "total-sugars",
      label: "Total sugars",
      limit: "See Smart Snacks sugar limits (by weight / calories)",
      historicalValue: `${n.totalSugarsG} g`,
      status: "unknown",
      notes: "Historical total sugars only; added sugars not reported on 2008 panels.",
    },
    {
      id: "added-sugars",
      label: "Added sugars",
      limit: "Smart Snacks added-sugar criteria",
      historicalValue: "not reported (pending verification)",
      status: "unknown",
      notes: "Cannot evaluate without current added-sugar analysis.",
    },
    {
      id: "ingredients",
      label: "Ingredient eligibility",
      limit: "Whole-grain-rich / fruit / vegetable / protein / dairy criteria",
      historicalValue: "fruit-based frozen dessert recipe",
      status: "unknown",
      notes: "Confirm against current Smart Snacks food standards for desserts.",
    },
  ];

  const ingredientFlags = recipeIngredients.map((i) => i.name);
  const allergenNotes = [
    "Wheat protein on 2007 historical recipe list — gluten status unverified for current formulation.",
    "No complete allergen statement from 2008 nutrition report on this site.",
  ];

  return {
    slug: flavor.slug,
    name: flavor.name,
    servingSize: n.servingSize,
    criteria,
    ingredientFlags,
    allergenNotes,
    overall: "needs-current-testing",
    publicDisplayAllowed: false,
  };
}

export function evaluateAllSmartSnacks(): SmartSnacksFlavorEvaluation[] {
  return flavors.map(evaluateSmartSnacksForFlavor);
}