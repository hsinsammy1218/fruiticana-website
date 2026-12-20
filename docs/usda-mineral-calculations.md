# USDA mineral calculations (Vitamin D, Calcium, Iron, Potassium)

## Purpose

The 2008 Northeast Laboratories report did not provide quantitative Vitamin D, calcium, iron, or potassium amounts suitable for 2026 FDA-format panels. Owner confirmation: every flavor is **only fruit** (nothing added). This document records how those four nutrients were calculated from **USDA FoodData Central** for a **90 g** (1/2 cup) fruit serving.

These values are **not** lab-tested on the current formulation and are **not** compliance-certified. Panel metadata keeps `verificationStatus: pending-formulation-verification`. Panel rows that show a calculated amount include the marker **calculated from USDA data**.

## Method

1. Prefer **Foundation** raw fruit; otherwise **SR Legacy** raw fruit (raisin, lemon for lemonade, grapefruit, apple).
2. Record FDC ID, description, and per-100 g amounts in `src/data/usda-nutrients.ts`.
3. `null` = nutrient **not reported** in that FDC entry → panel shows **pending verification**.
4. Numeric `0` = USDA **reported zero** → panel shows `0` with the USDA marker.
5. Scale: `serving = per100g × 90 / 100`.
6. No multi-fruit blends are specified in the lineup. Lemonade is mapped to **lemon** fruit only. If a blend were unspecified, equal parts by weight would be assumed and documented on that flavor.
7. FDA rounding (FDA Q&A guidance on quantitative vitamin/mineral amounts; increments for ages 4+ RDIs):
   - Vitamin D: nearest 0.1 mcg
   - Calcium: nearest 10 mg
   - Iron: nearest 0.1 mg
   - Potassium: nearest 10 mg
8. %DV uses 21 CFR 101.9(c)(8)(iii) vitamin/mineral increments (2% / 5% / 10%) against `FDA_DAILY_VALUES_AGES_4_PLUS` in `src/lib/fda-reference.ts`.

## Source downloads

- Foundation: `FoodData_Central_foundation_food_csv_2024-10-31`
- SR Legacy: `FoodData_Central_sr_legacy_food_csv_2018-04`

(Queried from the public USDA FDC dataset downloads; DEMO_KEY API was rate-limited at calculation time.)

## Per-flavor results (90 g serving, FDA-rounded)

| Flavor | FDC ID(s) | Description | Vit D (mcg) | Calcium (mg) | Iron (mg) | Potassium (mg) |
| --- | ---: | --- | --- | ---: | ---: | ---: |
| Apricot | 2710815 | Apricot, with skin, raw (Foundation) | pending (not reported) | 10 | 0.1 | 210 |
| Mango | 2710833 | Mango, Tommy Atkins, peeled, raw (Foundation) | pending (not reported) | 10 | 0 | 150 |
| Pineapple | 2346398 | Pineapple, raw (Foundation) | pending (not reported) | 10 | 0 | 120 |
| Banana | 1105314 | Bananas, ripe and slightly ripe, raw (Foundation) | pending (not reported) | 0 | 0 | 290 |
| Raisin | 168165 | Raisins, dark, seedless (SR Legacy) | 0 (reported) | 60 | 1.6 | 670 |
| Strawberry | 2346409 | Strawberries, raw (Foundation) | pending (not reported) | 20 | 0.2 | 140 |
| Lemonade | 167746 | Lemons, raw, without peel (SR Legacy) | 0 (reported) | 20 | 0.5 | 120 |
| Blueberry | 2346411 | Blueberries, raw (Foundation) | pending (not reported) | 10 | 0.3 | 80 |
| Grapefruit | 174673 | Grapefruit, raw, pink and red, all areas (SR Legacy) | 0 (reported) | 20 | 0.1 | 120 |
| Apple | 171688 | Apples, raw, with skin (SR Legacy) | 0 (reported) | 10 | 0.1 | 100 |
| Orange | 746771 | Oranges, raw, navels (Foundation) | pending (not reported) | 40 | 0.3 | 150 |
| Cantaloupe | 746770 | Melons, cantaloupe, raw (Foundation) | pending (not reported) | 10 | 0.3 | 140 |

## Gaps / assumptions

- Foundation foods typically **omit** Vitamin D for fruit; those flavors keep Vitamin D as **pending verification** (not shown as 0).
- SR Legacy fruit entries often **report Vitamin D as 0**; those show `0mcg`.
- Lemonade → lemon fruit only.
- Serving assumed to be **90 g of the named fruit** (historical lab serving size), not a frozen-dessert RACC confirmation under 21 CFR 101.12.
- Added sugars, Vitamin A, and Vitamin C rows are unchanged by this work.
- Historical laboratory macros and the disclosure line are unchanged.
- Banana calories were illegible on the 2008 scan. They are calculated from Energy (kcal, nutrient 208) on the same Foundation entry used for Banana minerals: FDC ID **1105314**, **97.0 kcal / 100 g**. Scale to 90 g is 87.3 kcal; FDA calorie rounding (`roundCalories`) declares **90**. The panel marks that amount **calculated from USDA data**. Energy was read from the public Foundation CSV downloads named above because the repo’s mineral transcription did not include kcal.

## Code

- Data: `src/data/usda-nutrients.ts`
- Rounding / %DV helpers: `src/lib/fda-reference.ts`
- Panel builder: `src/lib/nutrition-panel-model.ts`
