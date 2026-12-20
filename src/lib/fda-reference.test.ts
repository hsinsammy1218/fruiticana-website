import { describe, expect, it } from "vitest";
import {
  FDA_DAILY_VALUES_AGES_4_PLUS,
  percentDailyValue,
  percentDailyValueVitaminsMinerals,
  roundCalciumMg,
  roundCalories,
  roundFatGrams,
  roundIronMg,
  roundPotassiumMg,
  roundSodiumMg,
  roundVitaminDMcg,
  scalePer100gToServing,
} from "@/lib/fda-reference";
import { buildNutritionPanelModel } from "@/lib/nutrition-panel-model";
import { getFlavor } from "@/data/flavors";
import { USDA_CALCULATED_NOTE } from "@/data/usda-nutrients";

describe("FDA_DAILY_VALUES_AGES_4_PLUS", () => {
  it("matches the December 2026 reference set", () => {
    expect(FDA_DAILY_VALUES_AGES_4_PLUS).toEqual({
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
    });
  });
});

describe("rounding", () => {
  it("rounds calories per 21 CFR intervals", () => {
    expect(roundCalories(47)).toBe(45);
    expect(roundCalories(54)).toBe(50);
    expect(roundCalories(155)).toBe(160);
  });

  it("rounds sodium", () => {
    expect(roundSodiumMg(12)).toBe(10);
    expect(roundSodiumMg(15)).toBe(15);
  });

  it("rounds fat", () => {
    expect(roundFatGrams(0.4)).toBe(0);
    expect(roundFatGrams(1.2)).toBe(1);
  });

  it("rounds micronutrients per FDA guidance increments", () => {
    expect(roundVitaminDMcg(0)).toBe(0);
    expect(roundVitaminDMcg(0.14)).toBe(0.1);
    expect(roundCalciumMg(55.8)).toBe(60);
    expect(roundCalciumMg(4.5)).toBe(0);
    expect(roundIronMg(1.611)).toBe(1.6);
    expect(roundIronMg(0.0486)).toBe(0);
    expect(roundPotassiumMg(166.23)).toBe(170);
  });

  it("scales per-100 g values to a 90 g serving", () => {
    expect(scalePer100gToServing(100, 90)).toBe(90);
    expect(scalePer100gToServing(62, 90)).toBeCloseTo(55.8);
  });
});

describe("percentDailyValue", () => {
  it("recalculates mango sodium and carbohydrate against 2026 DVs", () => {
    const mango = getFlavor("mango");
    expect(mango).toBeDefined();
    const model = buildNutritionPanelModel(mango!.nutrition);
    const sodium = model.rows.find((r) => r.label === "Sodium");
    const carb = model.rows.find((r) => r.label === "Total Carbohydrate");
    expect(percentDailyValue(roundSodiumMg(15), FDA_DAILY_VALUES_AGES_4_PLUS.sodiumMg)).toBe(1);
    expect(sodium?.percentDv).toBe("1%");
    expect(carb?.percentDv).toBe("13%");
  });

  it("does not show protein %DV", () => {
    const mango = getFlavor("mango");
    const model = buildNutritionPanelModel(mango!.nutrition);
    const protein = model.rows.find((r) => r.label === "Protein");
    expect(protein?.percentDv).toBeUndefined();
  });

  it("declares Banana calories from USDA Energy with the USDA provenance note", () => {
    const banana = getFlavor("banana");
    const model = buildNutritionPanelModel(banana!.nutrition);
    expect(model.calories).toBe("90");
    expect(model.caloriesNote).toBe(USDA_CALCULATED_NOTE);
    expect(model.heading).toBe("Nutrition Information — 2026 FDA Format");
    expect(model.disclosure).toBe(
      "Presented using current FDA nutrition labeling standards. Based on historical laboratory data; current formulation verification is pending.",
    );
    expect(model.footnote).not.toMatch(/not legible/i);
  });

  it("omits pending added sugars and unreported Vitamin D while keeping USDA minerals", () => {
    const mango = getFlavor("mango");
    const model = buildNutritionPanelModel(mango!.nutrition);
    expect(mango!.nutrition.addedSugarsG).toBe("pending verification");
    expect(mango!.nutrition.vitaminDMcg).toBe("pending verification");
    expect(mango!.nutrition.vitaminAMcg).toBe("pending verification");
    expect(mango!.nutrition.vitaminCMg).toBe("pending verification");
    expect(model.rows.find((r) => r.label === "Includes Added Sugars")).toBeUndefined();
    expect(model.micronutrients.find((m) => m.label === "Vitamin D")).toBeUndefined();
    expect(model.optionalVitamins).toEqual([]);
    const potassium = model.micronutrients.find((m) => m.label === "Potassium");
    expect(potassium?.amount).toBe("150mg");
    expect(potassium?.percentDv).toBe("4%");
    expect(potassium?.note).toBe(USDA_CALCULATED_NOTE);
  });

  it("keeps reported Vitamin D on flavors whose USDA source reports it", () => {
    const raisin = getFlavor("raisin");
    const model = buildNutritionPanelModel(raisin!.nutrition);
    expect(model.micronutrients.find((m) => m.label === "Vitamin D")?.amount).toBe("0mcg");
  });

  it("uses vitamin/mineral %DV increments", () => {
    expect(percentDailyValueVitaminsMinerals(60, 1300)).toBe(4); // ~4.6% → nearest 2%
    expect(percentDailyValueVitaminsMinerals(1.6, 18)).toBe(8); // ~8.9% → nearest 2%
    expect(percentDailyValueVitaminsMinerals(670, 4700)).toBe(15); // ~14.3% → nearest 5%
  });
});