import { PENDING_VERIFICATION, type NutritionLabelMetadata } from "@/lib/fda-reference";
import {
  servingCaloriesForBanana,
  servingMineralsForFlavor,
  USDA_CALCULATED_NOTE,
} from "@/data/usda-nutrients";

/**
 * Flavor catalog.
 *
 * The 12 flavors match the original Fruiticana lineup documented in the
 * 2003-2011 business PDF: Apricot, Mango, Pineapple, Banana, Raisin,
 * Strawberry, Lemonade, Blueberry, Grapefruit, Apple, Orange, Cantaloupe.
 *
 * Nutrition values are transcribed from the historical laboratory analysis in
 * that PDF (Northeast Laboratories, Inc., report #20080318F, dated 2008-03-18).
 * They are labeled HISTORICAL everywhere in the UI and MUST be re-verified
 * against the current formulation before being published as a product label.
 *
 * Vitamin D, calcium, iron, and potassium quantitative amounts are calculated
 * from USDA FoodData Central raw-fruit values (see `usda-nutrients.ts`) for a
 * 90 g fruit serving — not from the 2008 lab report — and are marked as such
 * on the panel. Banana calories are calculated from Energy (kcal) on the same
 * USDA banana entry used for those minerals, then FDA-rounded for the 90 g
 * serving. Formulation verification remains pending.
 *
 * Images are high-quality fruit photography in WebP
 * (`/images/flavors/<slug>.webp`) representing each flavor.
 *
 * Photography still needed before this can show the real product:
 * Fruiticana in a cup for each featured flavor, a texture close-up,
 * the two school machines, and a rights-cleared school serving photo.
 * Do not use archived JPEGs or document scans as hero art.
 */

export const photographyNeeds = [
  "Fruiticana in a cup for each featured flavor",
  "Texture close-up of the frozen product",
  "The two machines used in the proposed school setup",
  "A rights-cleared photo of students being served at school",
] as const;

export type FlavorCategory =
  | "Tropical"
  | "Berry"
  | "Citrus"
  | "Orchard"
  | "Melon";

export type FlavorStatus = "original";

export type NutritionStatus = "historical-analysis";

/** A single Nutrition Facts panel value that may be missing in the source. */
export type Amount = number | "<1" | null | typeof PENDING_VERIFICATION;

export type NutritionFacts = {
  source: "historical-lab";
  metadata: NutritionLabelMetadata;
  servingSize: string;
  servingGrams: number;
  calories: Amount;
  /** Provenance marker when calories are USDA-calculated rather than lab-transcribed. */
  caloriesNote?: string;
  totalFatG: number;
  saturatedFatG: number;
  transFatG: number;
  cholesterolMg: number;
  sodiumMg: number;
  totalCarbG: number;
  dietaryFiberG: Amount;
  totalSugarsG: number;
  addedSugarsG: Amount;
  proteinG: Amount;
  vitaminDMcg: Amount;
  calciumMg: Amount;
  ironMg: Amount;
  potassiumMg: Amount;
  vitaminAMcg: Amount;
  vitaminCMg: Amount;
  /** @deprecated Transcribed 2008 panel %DV — audit only; not shown on 2026 panels */
  legacyVitaminADvPercent?: number;
  /** @deprecated Transcribed 2008 panel %DV — audit only */
  legacyVitaminCDvPercent?: number;
  /** @deprecated Transcribed 2008 panel %DV — audit only */
  legacyIronDvPercent?: number;
  lab: string;
  reportNumber: string;
  reportDate: string;
};

export type Flavor = {
  slug: string;
  name: string;
  category: FlavorCategory;
  /** Fruit accent color; used contextually, never as global chrome. */
  accent: string;
  tagline: string;
  description: string;
  detail: string;
  /**
   * Short customer-facing copy under the flavor photo on the product sheet.
   * Sensory and product-line language only — no health, allergen, sourcing,
   * or current-label claims.
   */
  blurb: string;
  image: string;
  imageAlt: string;
  featured: boolean;
  status: FlavorStatus;
  nutritionStatus: NutritionStatus;
  nutrition: NutritionFacts;
};

const LABEL_META: NutritionLabelMetadata = {
  laboratoryAnalysisDate: "2008-03-18",
  nutritionLabelingStandard: "2026-fda-format",
  calculationDate: "2026-12-13",
  nutrientSource: "historical-laboratory-transcript",
  verificationStatus: "pending-formulation-verification",
  servingSize: "1/2 cup (4 oz)",
  servingGrams: 90,
  formulationVersion: "2007-recipe-lineup-historical",
  lab: "Northeast Laboratories, Inc.",
  reportNumber: "20080318F",
  productCategoryNote:
    "Laboratory serving 1/2 cup (90 g). Reference amount customarily consumed (RACC) for frozen dessert category not confirmed against 21 CFR 101.12 in this pass.",
};

const LAB = {
  source: "historical-lab" as const,
  metadata: LABEL_META,
  servingSize: LABEL_META.servingSize,
  servingGrams: LABEL_META.servingGrams,
  addedSugarsG: PENDING_VERIFICATION,
  vitaminAMcg: PENDING_VERIFICATION,
  vitaminCMg: PENDING_VERIFICATION,
  lab: LABEL_META.lab,
  reportNumber: LABEL_META.reportNumber,
  reportDate: LABEL_META.laboratoryAnalysisDate,
};

function withUsdaMinerals(slug: string) {
  return servingMineralsForFlavor(slug);
}

const flavorCatalog: Omit<Flavor, "nutritionStatus">[] = [
  {
    slug: "apricot",
    name: "Apricot",
    category: "Orchard",
    accent: "#FF8A20",
    tagline: "Soft, sun-warmed orchard fruit.",
    description: "Mellow, honeyed apricot with a gentle tang.",
    detail:
      "A smooth scoop built around the soft, sun-ripened sweetness of apricot - delicate, golden, and never heavy.",
    blurb:
      "Soft apricot brings a gentle orchard sweetness to this cream-less frozen treat — golden, mellow, and lightly tangy.",
    image: "/images/flavors/apricot.webp",
    imageAlt: "Fresh ripe apricots",
    featured: false,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("apricot"),
      calories: 100,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 10,
            totalCarbG: 25,
            dietaryFiberG: "<1",
            totalSugarsG: 14,
      proteinG: 0,
      legacyVitaminADvPercent: 25,
      legacyVitaminCDvPercent: 15,
            
    },
  },
  {
    slug: "mango",
    name: "Mango",
    category: "Tropical",
    accent: "#FFA000",
    tagline: "Golden and tropical.",
    description: "Ripe, juicy mango with a velvety finish.",
    detail:
      "Peak-season mango blended into a silky frozen scoop - bright, tropical, and endlessly refreshing.",
    blurb:
      "Ripe mango shines in this cream-less frozen scoop — golden, tropical, and juicy from the first spoonful.",
    image: "/images/flavors/mango.webp",
    imageAlt: "Fresh ripe mango fruit",
    featured: true,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("mango"),
      calories: 150,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 15,
            totalCarbG: 36,
            dietaryFiberG: 1,
            totalSugarsG: 26,
      proteinG: 0,
      legacyVitaminADvPercent: 10,
      legacyVitaminCDvPercent: 10,
            
    },
  },
  {
    slug: "pineapple",
    name: "Pineapple",
    category: "Tropical",
    accent: "#FFB400",
    tagline: "Bright, tangy, tropical.",
    description: "Sun-ripe pineapple with a lively snap.",
    detail:
      "Juicy pineapple turns tart-sweet and creamy - a tropical scoop with a refreshing edge.",
    blurb:
      "Juicy pineapple gives this cream-less frozen treat a tart-sweet tropical snap — bright, sunny, and refreshing.",
    image: "/images/flavors/pineapple.webp",
    imageAlt: "Fresh pineapple fruit",
    featured: true,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("pineapple"),
      calories: 130,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 15,
            totalCarbG: 33,
            dietaryFiberG: 0,
            totalSugarsG: 27,
      proteinG: 0,
      legacyVitaminADvPercent: 0,
      legacyVitaminCDvPercent: 10,
            
    },
  },
  {
    slug: "banana",
    name: "Banana",
    category: "Tropical",
    accent: "#F0C000",
    tagline: "Smooth and mellow.",
    description: "Creamy banana, naturally sweet.",
    detail:
      "Ripe banana gives this scoop a naturally smooth, mellow sweetness - comforting and easy to love.",
    blurb:
      "Ripe banana makes a mellow cream-less frozen scoop — smooth, comforting, and easy to love.",
    image: "/images/flavors/banana.webp",
    imageAlt: "Fresh ripe bananas",
    featured: false,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("banana"),
      // Historical scan calorie line was illegible; value is scaled from USDA
      // FDC 1105314 Energy (kcal) for the 90 g serving and FDA-rounded.
      calories: servingCaloriesForBanana(),
      caloriesNote: USDA_CALCULATED_NOTE,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 10,
            totalCarbG: 28,
            dietaryFiberG: 3,
            totalSugarsG: 20,
      proteinG: 0,
      legacyVitaminADvPercent: 0,
      legacyVitaminCDvPercent: 15,
            
    },
  },
  {
    slug: "raisin",
    name: "Raisin",
    category: "Orchard",
    accent: "#8A2E48",
    tagline: "Deep and naturally sweet.",
    description: "Rich, mellow sweetness from the vine.",
    detail:
      "An unexpected favorite - the deep, caramel-like sweetness of raisin in a smooth frozen scoop.",
    blurb:
      "Deep raisin sweetness fills this cream-less frozen treat — rich, mellow, and warmly unexpected.",
    image: "/images/flavors/raisin.webp",
    imageAlt: "Plump raisins",
    featured: false,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("raisin"),
      calories: 100,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 20,
            totalCarbG: 24,
            dietaryFiberG: 4,
            totalSugarsG: 16,
      proteinG: "<1",
      legacyVitaminADvPercent: 0,
      legacyVitaminCDvPercent: 2,
            
    },
  },
  {
    slug: "strawberry",
    name: "Strawberry",
    category: "Berry",
    accent: "#FF2A2A",
    tagline: "Ripe, red, and classic.",
    description: "Bright, ripe strawberry - a timeless favorite.",
    detail:
      "Ripe strawberries make a bright, fragrant scoop that tastes like the best of summer.",
    blurb:
      "Ripe strawberry turns into a classic cream-less frozen scoop — bright, fragrant, and full of summer berry flavor.",
    image: "/images/flavors/strawberry.webp",
    imageAlt: "Fresh ripe strawberries",
    featured: true,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("strawberry"),
      calories: 130,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 15,
            totalCarbG: 32,
            dietaryFiberG: 2,
            totalSugarsG: 15,
      proteinG: 0,
      legacyVitaminADvPercent: 0,
      legacyVitaminCDvPercent: 90,
            legacyIronDvPercent: 2,
    },
  },
  {
    slug: "lemonade",
    name: "Lemonade",
    category: "Citrus",
    accent: "#FFE014",
    tagline: "Cool and zesty.",
    description: "Zesty lemonade with a refreshing bite.",
    detail:
      "All the zip of a cold glass of lemonade, frozen into a bright, palate-cleansing scoop.",
    blurb:
      "Cool lemonade zest lights up this cream-less frozen treat — crisp, citrusy, and wonderfully refreshing.",
    image: "/images/flavors/lemonade.webp",
    imageAlt: "Fresh lemons",
    featured: false,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("lemonade"),
      calories: 120,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 15,
            totalCarbG: 30,
            dietaryFiberG: 0,
            totalSugarsG: 22,
      proteinG: 0,
      legacyVitaminADvPercent: 2,
      legacyVitaminCDvPercent: 50,
            
    },
  },
  {
    slug: "blueberry",
    name: "Blueberry",
    category: "Berry",
    accent: "#2F52B8",
    tagline: "Deep berry, gently sweet.",
    description: "Plump blueberries, cool and mellow.",
    detail:
      "Sweet-tart blueberries fold into a smooth, deep-purple scoop with a mellow berry finish.",
    blurb:
      "Plump blueberries lend a deep berry note to this cream-less frozen scoop — gently sweet with a cool, mellow finish.",
    image: "/images/flavors/blueberry.webp",
    imageAlt: "Fresh blueberries",
    featured: true,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("blueberry"),
      calories: 140,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 15,
            totalCarbG: 34,
            dietaryFiberG: 2,
            totalSugarsG: 20,
      proteinG: 0,
      legacyVitaminADvPercent: 0,
      legacyVitaminCDvPercent: 10,
            
    },
  },
  {
    slug: "grapefruit",
    name: "Grapefruit",
    category: "Citrus",
    accent: "#FF5A30",
    tagline: "Crisp and refreshing.",
    description: "Bittersweet grapefruit, bright and clean.",
    detail:
      "Ruby grapefruit brings a crisp, bittersweet brightness - refreshing and grown-up.",
    blurb:
      "Bittersweet grapefruit keeps this cream-less frozen treat bright and clean — crisp citrus with a grown-up edge.",
    image: "/images/flavors/grapefruit.webp",
    imageAlt: "Fresh pink grapefruit",
    featured: false,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("grapefruit"),
      calories: 110,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 10,
            totalCarbG: 28,
            dietaryFiberG: 1,
            totalSugarsG: 20,
      proteinG: 0,
      legacyVitaminADvPercent: 0,
      legacyVitaminCDvPercent: 50,
            
    },
  },
  {
    slug: "apple",
    name: "Apple",
    category: "Orchard",
    accent: "#D40A28",
    tagline: "Crisp and orchard-fresh.",
    description: "Cool, crisp apple - clean and simple.",
    detail:
      "Crisp orchard apple in a clean, refreshing scoop - simple and satisfying.",
    blurb:
      "Crisp orchard apple becomes a simple cream-less frozen scoop — cool, clean, and quietly satisfying.",
    image: "/images/flavors/apple.webp",
    imageAlt: "Fresh red apples",
    featured: false,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("apple"),
      calories: 100,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 10,
            totalCarbG: 25,
            dietaryFiberG: 0,
            totalSugarsG: 16,
      proteinG: 0,
      legacyVitaminADvPercent: 0,
      legacyVitaminCDvPercent: 0,
            
    },
  },
  {
    slug: "orange",
    name: "Orange",
    category: "Citrus",
    accent: "#FF6E00",
    tagline: "Sweet and citrus-bright.",
    description: "Juicy orange, sweet and sunny.",
    detail:
      "Sweet, juicy orange delivers a sunny citrus scoop that's bright from the first bite.",
    blurb:
      "Sweet sunny orange fills this cream-less frozen treat — juicy citrus flavor in a smooth, cheerful scoop.",
    image: "/images/flavors/orange.webp",
    imageAlt: "Fresh ripe oranges",
    featured: true,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("orange"),
      calories: 120,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 15,
            totalCarbG: 30,
            dietaryFiberG: 0,
            totalSugarsG: 21,
      proteinG: 0,
      legacyVitaminADvPercent: 2,
      legacyVitaminCDvPercent: 50,
            
    },
  },
  {
    slug: "cantaloupe",
    name: "Cantaloupe",
    category: "Melon",
    accent: "#FF7A28",
    tagline: "Cool melon, softly sweet.",
    description: "Ripe cantaloupe, mellow and juicy.",
    detail:
      "Ripe cantaloupe makes a softly sweet, juicy melon scoop - cool and unexpectedly elegant.",
    blurb:
      "Ripe cantaloupe makes a softly sweet cream-less frozen scoop — juicy melon flavor that feels cool and elegant.",
    image: "/images/flavors/cantaloupe.webp",
    imageAlt: "Fresh ripe cantaloupe",
    featured: true,
    status: "original",
    nutrition: {
      ...LAB,
      ...withUsdaMinerals("cantaloupe"),
      calories: 120,
            totalFatG: 0,
            saturatedFatG: 0,
            transFatG: 0,
      cholesterolMg: 0,
            sodiumMg: 25,
            totalCarbG: 28,
            dietaryFiberG: 0,
            totalSugarsG: 21,
      proteinG: 0,
      legacyVitaminADvPercent: 40,
      legacyVitaminCDvPercent: 40,
            
    },
  },
];

export const flavors: Flavor[] = flavorCatalog.map((flavor) => ({
  ...flavor,
  nutritionStatus: "historical-analysis",
}));

export const flavorSlugs = flavors.map((f) => f.slug);

export const featuredFlavors = flavors.filter((f) => f.featured);

export const flavorCategories = Array.from(
  new Set(flavors.map((f) => f.category)),
) as FlavorCategory[];

export function getFlavor(slug: string): Flavor | undefined {
  return flavors.find((f) => f.slug === slug);
}

/** Related flavors: same category first, then fill from the rest. */
export function getRelatedFlavors(slug: string, count = 3): Flavor[] {
  const current = getFlavor(slug);
  if (!current) return [];
  const sameCategory = flavors.filter(
    (f) => f.slug !== slug && f.category === current.category,
  );
  const others = flavors.filter(
    (f) => f.slug !== slug && f.category !== current.category,
  );
  return [...sameCategory, ...others].slice(0, count);
}
