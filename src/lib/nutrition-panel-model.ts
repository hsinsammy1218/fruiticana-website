import type { NutritionFacts } from "@/data/flavors";
import {
  FDA_DAILY_VALUES_AGES_4_PLUS,
  FDA_DV_FOOTNOTE,
  PENDING_VERIFICATION,
  formatDeclaredAmount,
  formatPercentDv,
  isMissing,
  isPending,
  labAmountAsNumber,
  percentDailyValue,
  roundCalories,
  roundCarbOrProteinGrams,
  roundCholesterolMg,
  roundFatGrams,
  roundSodiumMg,
  type LabAmount,
  type NutritionLabelMetadata,
} from "@/lib/fda-reference";

export const NUTRITION_HEADING_2026 = "Nutrition Information — 2026 FDA Format";

export const NUTRITION_DISCLOSURE_2026 =
  "Presented using current FDA nutrition labeling standards. Based on historical laboratory data; current formulation verification is pending.";

export type PanelRow = {
  label: string;
  amount: string;
  percentDv?: string;
  indent?: boolean;
  strong?: boolean;
};

export type MicronutrientRow = {
  label: string;
  amount: string;
  percentDv?: string;
};

export type NutritionPanelModel = {
  heading: typeof NUTRITION_HEADING_2026;
  disclosure: typeof NUTRITION_DISCLOSURE_2026;
  servingSize: string;
  servingGrams: number;
  calories: string;
  rows: PanelRow[];
  micronutrients: MicronutrientRow[];
  optionalVitamins: MicronutrientRow[];
  footnote: string;
  metadata: NutritionLabelMetadata;
  bananaCalorieNote?: string;
};

function formatRoundedNumber(value: number, unit: string): string {
  const trimmed = Number.isInteger(value) ? String(value) : String(value);
  return `${trimmed}${unit}`;
}

function rowFromGrams(
  label: string,
  raw: LabAmount,
  rounded: number | null,
  dv: number | null,
  options?: { indent?: boolean; strong?: boolean; showDv?: boolean },
): PanelRow {
  const showDv = options?.showDv ?? true;
  let amount: string;
  if (isPending(raw)) {
    amount = PENDING_VERIFICATION;
  } else if (isMissing(raw)) {
    amount = "\u2014";
  } else if (raw === "<1") {
    amount = "<1g";
  } else if (rounded !== null) {
    amount = formatRoundedNumber(rounded, "g");
  } else {
    amount = formatDeclaredAmount(raw, "g");
  }
  return {
    label,
    amount,
    percentDv: showDv ? formatPercentDv(dv) : undefined,
    indent: options?.indent,
    strong: options?.strong,
  };
}

/** Build a 2026-format panel model from historical lab facts (recalculated %DVs). */
export function buildNutritionPanelModel(n: NutritionFacts): NutritionPanelModel {
  const caloriesRaw = n.calories;
  let caloriesDisplay: string;
  if (isPending(caloriesRaw)) caloriesDisplay = PENDING_VERIFICATION;
  else if (isMissing(caloriesRaw)) caloriesDisplay = "\u2014";
  else if (typeof caloriesRaw === "number")
    caloriesDisplay = String(roundCalories(caloriesRaw));
  else caloriesDisplay = "\u2014";

  const totalFatRounded = roundFatGrams(n.totalFatG);
  const satFatRounded = roundFatGrams(n.saturatedFatG);
  const transFatRounded = roundFatGrams(n.transFatG);
  const cholRounded = roundCholesterolMg(n.cholesterolMg);
  const sodiumRounded = roundSodiumMg(n.sodiumMg);
  const carbRounded = roundCarbOrProteinGrams(n.totalCarbG);
  const fiberNumeric = labAmountAsNumber(n.dietaryFiberG);
  const fiberRounded =
    fiberNumeric === null ? null : roundCarbOrProteinGrams(fiberNumeric);
  const proteinNumeric = labAmountAsNumber(n.proteinG);
  const proteinRounded =
    proteinNumeric === null ? null : roundCarbOrProteinGrams(proteinNumeric);
  const totalSugarsRounded = roundCarbOrProteinGrams(n.totalSugarsG);

  const rows: PanelRow[] = [
    rowFromGrams("Total Fat", n.totalFatG, totalFatRounded, percentDailyValue(totalFatRounded, FDA_DAILY_VALUES_AGES_4_PLUS.totalFatG), {
      strong: true,
    }),
    rowFromGrams(
      "Saturated Fat",
      n.saturatedFatG,
      satFatRounded,
      percentDailyValue(satFatRounded, FDA_DAILY_VALUES_AGES_4_PLUS.saturatedFatG),
      { indent: true },
    ),
    {
      label: "Trans Fat",
      amount: formatRoundedNumber(transFatRounded, "g"),
      indent: true,
    },
    rowFromGrams(
      "Cholesterol",
      n.cholesterolMg,
      cholRounded,
      percentDailyValue(cholRounded, FDA_DAILY_VALUES_AGES_4_PLUS.cholesterolMg),
      { strong: true },
    ),
    rowFromGrams(
      "Sodium",
      n.sodiumMg,
      sodiumRounded,
      percentDailyValue(sodiumRounded, FDA_DAILY_VALUES_AGES_4_PLUS.sodiumMg),
      { strong: true },
    ),
    rowFromGrams(
      "Total Carbohydrate",
      n.totalCarbG,
      carbRounded,
      percentDailyValue(carbRounded, FDA_DAILY_VALUES_AGES_4_PLUS.totalCarbohydrateG),
      { strong: true },
    ),
    rowFromGrams(
      "Dietary Fiber",
      n.dietaryFiberG,
      fiberRounded,
      percentDailyValue(fiberRounded, FDA_DAILY_VALUES_AGES_4_PLUS.dietaryFiberG),
      { indent: true },
    ),
    {
      label: "Total Sugars",
      amount:
        n.totalSugarsG !== undefined
          ? formatRoundedNumber(totalSugarsRounded, "g")
          : PENDING_VERIFICATION,
      indent: true,
    },
    {
      label: "Includes Added Sugars",
      amount: isPending(n.addedSugarsG)
        ? PENDING_VERIFICATION
        : formatDeclaredAmount(n.addedSugarsG, "g"),
      percentDv: isPending(n.addedSugarsG)
        ? undefined
        : formatPercentDv(
            percentDailyValue(
              labAmountAsNumber(n.addedSugarsG),
              FDA_DAILY_VALUES_AGES_4_PLUS.addedSugarsG,
            ),
          ),
      indent: true,
    },
    rowFromGrams("Protein", n.proteinG, proteinRounded, null, {
      strong: true,
      showDv: false,
    }),
  ];

  const micronutrients: MicronutrientRow[] = [
    {
      label: "Vitamin D",
      amount: isPending(n.vitaminDMcg)
        ? PENDING_VERIFICATION
        : formatDeclaredAmount(n.vitaminDMcg, "mcg"),
      percentDv: isPending(n.vitaminDMcg)
        ? undefined
        : formatPercentDv(
            percentDailyValue(
              labAmountAsNumber(n.vitaminDMcg),
              FDA_DAILY_VALUES_AGES_4_PLUS.vitaminDMcg,
            ),
          ),
    },
    {
      label: "Calcium",
      amount: isPending(n.calciumMg)
        ? PENDING_VERIFICATION
        : formatDeclaredAmount(n.calciumMg, "mg"),
      percentDv: isPending(n.calciumMg)
        ? undefined
        : formatPercentDv(
            percentDailyValue(
              labAmountAsNumber(n.calciumMg),
              FDA_DAILY_VALUES_AGES_4_PLUS.calciumMg,
            ),
          ),
    },
    {
      label: "Iron",
      amount: isPending(n.ironMg) ? PENDING_VERIFICATION : formatDeclaredAmount(n.ironMg, "mg"),
      percentDv: isPending(n.ironMg)
        ? undefined
        : formatPercentDv(
            percentDailyValue(labAmountAsNumber(n.ironMg), FDA_DAILY_VALUES_AGES_4_PLUS.ironMg),
          ),
    },
    {
      label: "Potassium",
      amount: isPending(n.potassiumMg)
        ? PENDING_VERIFICATION
        : formatDeclaredAmount(n.potassiumMg, "mg"),
      percentDv: isPending(n.potassiumMg)
        ? undefined
        : formatPercentDv(
            percentDailyValue(
              labAmountAsNumber(n.potassiumMg),
              FDA_DAILY_VALUES_AGES_4_PLUS.potassiumMg,
            ),
          ),
    },
  ];

  const optionalVitamins: MicronutrientRow[] = [];
  if (!isPending(n.vitaminAMcg) && !isMissing(n.vitaminAMcg)) {
    optionalVitamins.push({
      label: "Vitamin A",
      amount: formatDeclaredAmount(n.vitaminAMcg, "mcg"),
      percentDv: formatPercentDv(
        percentDailyValue(labAmountAsNumber(n.vitaminAMcg), 900),
      ),
    });
  } else if (isPending(n.vitaminAMcg)) {
    optionalVitamins.push({
      label: "Vitamin A",
      amount: PENDING_VERIFICATION,
    });
  }
  if (!isPending(n.vitaminCMg) && !isMissing(n.vitaminCMg)) {
    optionalVitamins.push({
      label: "Vitamin C",
      amount: formatDeclaredAmount(n.vitaminCMg, "mg"),
      percentDv: formatPercentDv(
        percentDailyValue(labAmountAsNumber(n.vitaminCMg), 90),
      ),
    });
  } else if (isPending(n.vitaminCMg)) {
    optionalVitamins.push({
      label: "Vitamin C",
      amount: PENDING_VERIFICATION,
    });
  }

  return {
    heading: NUTRITION_HEADING_2026,
    disclosure: NUTRITION_DISCLOSURE_2026,
    servingSize: n.servingSize,
    servingGrams: n.servingGrams,
    calories: caloriesDisplay,
    rows,
    micronutrients,
    optionalVitamins,
    footnote: FDA_DV_FOOTNOTE,
    metadata: n.metadata,
    bananaCalorieNote:
      n.calories === null
        ? "The calorie value for this flavor was not legible in the source document and is intentionally left blank."
        : undefined,
  };
}