import { describe, expect, it } from "vitest";
import { flavorSlugs, getFlavor } from "@/data/flavors";
import {
  USDA_BANANA_ENERGY_KCAL_PER_100G,
  USDA_BANANA_FDC_ID,
  USDA_FLAVOR_MINERALS,
  servingCaloriesForBanana,
  servingMineralsForFlavor,
} from "@/data/usda-nutrients";
import {
  PENDING_VERIFICATION,
  roundCalories,
  scalePer100gToServing,
} from "@/lib/fda-reference";

describe("USDA mineral nutrients", () => {
  it("covers every catalog flavor with an FDC citation", () => {
    for (const slug of flavorSlugs) {
      const entry = USDA_FLAVOR_MINERALS[slug];
      expect(entry, slug).toBeDefined();
      expect(entry.foods.length).toBeGreaterThan(0);
      for (const food of entry.foods) {
        expect(food.fdcId).toBeGreaterThan(0);
        expect(food.description.length).toBeGreaterThan(0);
        expect(food.citation).toMatch(/FDC ID/);
        expect(food.citation).toMatch(/USDA FoodData Central/);
      }
    }
  });

  it("distinguishes USDA-reported zero Vitamin D from not reported", () => {
    // SR Legacy raisin reports Vitamin D as 0
    expect(USDA_FLAVOR_MINERALS.raisin.per100g.vitaminDMcg).toBe(0);
    expect(servingMineralsForFlavor("raisin").vitaminDMcg).toBe(0);

    // Foundation apricot has no Vitamin D nutrient row
    expect(USDA_FLAVOR_MINERALS.apricot.per100g.vitaminDMcg).toBeNull();
    expect(servingMineralsForFlavor("apricot").vitaminDMcg).toBe(PENDING_VERIFICATION);
  });

  it("applies FDA-rounded per-serving minerals on flavor nutrition facts", () => {
    const raisin = getFlavor("raisin");
    expect(raisin?.nutrition.vitaminDMcg).toBe(0);
    expect(raisin?.nutrition.calciumMg).toBe(60);
    expect(raisin?.nutrition.ironMg).toBe(1.6);
    expect(raisin?.nutrition.potassiumMg).toBe(670);

    const mango = getFlavor("mango");
    expect(mango?.nutrition.vitaminDMcg).toBe(PENDING_VERIFICATION);
    expect(mango?.nutrition.calciumMg).toBe(10);
    expect(mango?.nutrition.ironMg).toBe(0);
    expect(mango?.nutrition.potassiumMg).toBe(150);
  });

  it("scales Banana Energy from FDC 1105314 to FDA-rounded 90 g calories", () => {
    expect(USDA_BANANA_FDC_ID).toBe(1105314);
    expect(USDA_FLAVOR_MINERALS.banana.foods[0]?.fdcId).toBe(USDA_BANANA_FDC_ID);
    expect(USDA_BANANA_ENERGY_KCAL_PER_100G).toBe(97);
    expect(scalePer100gToServing(USDA_BANANA_ENERGY_KCAL_PER_100G, 90)).toBe(87.3);
    expect(roundCalories(87.3)).toBe(90);
    expect(servingCaloriesForBanana()).toBe(90);
  });

  it("keeps formulation verification pending in metadata", () => {
    for (const slug of flavorSlugs) {
      expect(getFlavor(slug)?.nutrition.metadata.verificationStatus).toBe(
        "pending-formulation-verification",
      );
      expect(getFlavor(slug)?.nutrition.metadata.nutrientSource).toBe(
        "historical-laboratory-transcript",
      );
    }
  });
});
