import { describe, expect, it } from "vitest";
import {
  FDA_DAILY_VALUES_AGES_4_PLUS,
  percentDailyValue,
  roundCalories,
  roundFatGrams,
  roundSodiumMg,
} from "@/lib/fda-reference";
import { buildNutritionPanelModel } from "@/lib/nutrition-panel-model";
import { getFlavor } from "@/data/flavors";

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

  it("marks added sugars and vitamin D as pending verification", () => {
    const mango = getFlavor("mango");
    const model = buildNutritionPanelModel(mango!.nutrition);
    const added = model.rows.find((r) => r.label === "Includes Added Sugars");
    expect(added?.amount).toBe("pending verification");
    expect(model.micronutrients.find((m) => m.label === "Vitamin D")?.amount).toBe(
      "pending verification",
    );
  });
});