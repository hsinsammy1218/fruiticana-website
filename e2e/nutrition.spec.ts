import { test, expect } from "@playwright/test";
import { flavorSlugs } from "./helpers";

const flavorsWithReportedVitaminD = new Set([
  "raisin",
  "lemonade",
  "grapefruit",
  "apple",
]);

test.describe("nutrition", () => {
  test("shows flavors, servings, and nutrition facts on product", async ({ page }) => {
    await page.goto("/product");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /what is fruiticana/i,
      }),
    ).toBeVisible();
    await expect(page.getByText("Needs current testing")).toHaveCount(0);
    await expect(page.getByText("2007 recipe / 2026 nutrition format")).toHaveCount(0);
    await expect(
      page.getByText(/Confirm calories \(where missing\)/i),
    ).toHaveCount(0);
    await expect(
      page.getByText(/Wheat protein appears on the 2007 list/i),
    ).toHaveCount(0);
    await expect(
      page
        .locator("#nutrition article")
        .getByText(
          "Presented using current FDA nutrition labeling standards. Based on historical laboratory data; current formulation verification is pending.",
        ),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Nutrition Information — 2026 FDA Format/i }),
    ).toBeVisible();
    await expect(page.getByText("Nutrient source", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Report number", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Verification status", { exact: true })).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: /historical serving information/i }),
    ).toBeVisible();
    await expect(page.getByText(/historical laboratory serving \(4 oz\)/i)).toBeVisible();
    await expect(page.getByText("Calories per 4 oz")).toBeVisible();
    await expect(page.getByText("0g").first()).toBeVisible();
    await expect(page.getByText("90–150").first()).toBeVisible();
    await expect(
      page.getByText(/Banana calories stay blank because the source scan was illegible/i),
    ).toHaveCount(0);
    await expect(
      page.locator("#ingredients li").filter({ hasText: "Wheat protein" }),
    ).toBeVisible();
    await expect(
      page.locator("#ingredients li").filter({ hasText: "Mar/az" }),
    ).toBeVisible();
    await expect(page.getByText("Historical recipe", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /fruiticana creamless ice cream/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /what's actually in fruiticana/i }),
    ).toBeVisible();
    await expect(
      page.getByText(/formulation verification is pending/i).first(),
    ).toBeVisible();
  });

  test("switching flavors updates the panel and shareable URL", async ({
    page,
  }) => {
    await page.goto("/product#nutrition");

    await page.locator("#nutrition").getByRole("link", { name: "Strawberry", exact: true }).click();
    await expect(page).toHaveURL(/flavor=strawberry/);
    await expect(
      page.locator("#nutrition").getByRole("heading", { name: "Strawberry" }),
    ).toBeVisible();
    await expect(
      page.locator("#nutrition").getByRole("link", { name: "Strawberry", exact: true }),
    ).toHaveAttribute("aria-current", "true");
    await expect(
      page.locator("#nutrition").getByText("Potassium", { exact: true }),
    ).toBeVisible();
    await expect(page.locator("#nutrition").getByText("140mg", { exact: true })).toBeVisible();
    await expect(
      page.locator("#nutrition").getByText(/calculated from USDA data/i).first(),
    ).toBeVisible();
    await expect(
      page.locator("#nutrition article").getByText(/pending verification/i),
    ).toHaveCount(0);
    await expect(
      page.locator("#nutrition article").getByText("Includes Added Sugars"),
    ).toHaveCount(0);
  });

  test("hides pending-verification rows on every flavor panel and comparison view", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    for (const slug of flavorSlugs) {
      await page.goto(`/flavors/${slug}`);
      const panel = page.locator("article").filter({
        hasText: "Nutrition Information — 2026 FDA Format",
      });
      await expect(panel.getByText("Nutrition Information — 2026 FDA Format")).toBeVisible();
      await expect(
        panel.getByText(
          "Presented using current FDA nutrition labeling standards. Based on historical laboratory data; current formulation verification is pending.",
        ),
      ).toBeVisible();
      await expect(panel.getByText(/pending verification/i)).toHaveCount(0);
      await expect(panel.getByText("Includes Added Sugars")).toHaveCount(0);
      await expect(panel.getByText(/optional nutrients/i)).toHaveCount(0);
      await expect(panel.getByText("Vitamin A")).toHaveCount(0);
      await expect(panel.getByText("Vitamin C")).toHaveCount(0);
      await expect(panel.getByText("Calcium", { exact: true })).toBeVisible();
      await expect(panel.getByText("Iron", { exact: true })).toBeVisible();
      await expect(panel.getByText("Potassium", { exact: true })).toBeVisible();
      await expect(panel.getByText("Total Sugars")).toBeVisible();
      if (flavorsWithReportedVitaminD.has(slug)) {
        await expect(panel.getByText("Vitamin D", { exact: true })).toBeVisible();
        await expect(panel.getByText("0mcg", { exact: true })).toBeVisible();
      } else {
        await expect(panel.getByText("Vitamin D")).toHaveCount(0);
      }

      await page.goto(`/product?flavor=${slug}#nutrition`);
      const comparison = page.locator("#nutrition article");
      await expect(page.getByText("Needs current testing")).toHaveCount(0);
      await expect(
        comparison.getByText("Nutrition Information — 2026 FDA Format"),
      ).toBeVisible();
      await expect(
        comparison.getByText(
          "Presented using current FDA nutrition labeling standards. Based on historical laboratory data; current formulation verification is pending.",
        ),
      ).toBeVisible();
      await expect(comparison.getByText(/pending verification/i)).toHaveCount(0);
      await expect(comparison.getByText("Includes Added Sugars")).toHaveCount(0);
      await expect(comparison.getByText(/optional nutrients/i)).toHaveCount(0);
      await expect(comparison.getByText("Vitamin A")).toHaveCount(0);
      await expect(comparison.getByText("Vitamin C")).toHaveCount(0);
      await expect(comparison.getByText("Calcium", { exact: true })).toBeVisible();
      await expect(comparison.getByText("Iron", { exact: true })).toBeVisible();
      await expect(comparison.getByText("Potassium", { exact: true })).toBeVisible();
      if (flavorsWithReportedVitaminD.has(slug)) {
        await expect(comparison.getByText("Vitamin D", { exact: true })).toBeVisible();
      } else {
        await expect(comparison.getByText("Vitamin D")).toHaveCount(0);
      }
    }
  });

  test("shows USDA-calculated Banana calories on the public panel", async ({
    page,
  }) => {
    await page.goto("/flavors/banana");
    const panel = page.locator("article").filter({
      hasText: "Nutrition Information — 2026 FDA Format",
    });
    await expect(panel.getByText("Nutrition Information — 2026 FDA Format")).toBeVisible();
    await expect(
      panel.getByText(
        "Presented using current FDA nutrition labeling standards. Based on historical laboratory data; current formulation verification is pending.",
      ),
    ).toBeVisible();
    await expect(
      panel.getByText("Calories (calculated from USDA data)"),
    ).toBeVisible();
    await expect(panel.getByText("90", { exact: true })).toBeVisible();
    await expect(panel.getByText(/not legible/i)).toHaveCount(0);
    await expect(panel.getByText(/pending verification/i)).toHaveCount(0);
    await expect(panel.getByText("Calcium", { exact: true })).toBeVisible();
    await expect(panel.getByText("Iron", { exact: true })).toBeVisible();
    await expect(panel.getByText("Potassium", { exact: true })).toBeVisible();
    await expect(panel.getByText("Vitamin D")).toHaveCount(0);

    await page.goto("/product?flavor=banana#nutrition");
    const comparison = page.locator("#nutrition article");
    await expect(comparison.getByRole("heading", { name: "Banana" })).toBeVisible();
    await expect(
      comparison.getByText("Calories (calculated from USDA data)"),
    ).toBeVisible();
    await expect(comparison.getByText("90", { exact: true })).toBeVisible();
    await expect(comparison.getByText(/not legible/i)).toHaveCount(0);
    await expect(comparison.getByText(/pending verification/i)).toHaveCount(0);
  });

  test("preserves flavor deep links through the nutrition redirect", async ({
    page,
  }) => {
    await page.goto("/nutrition?flavor=mango");
    await expect(page).toHaveURL(/\/product\?flavor=mango/);
    await expect(
      page.locator("#nutrition").getByRole("link", { name: "Mango", exact: true }),
    ).toHaveAttribute("aria-current", "true");
  });
});