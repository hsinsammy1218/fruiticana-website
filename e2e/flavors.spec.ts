import { test, expect } from "@playwright/test";
import { flavorSlugs } from "./helpers";

test.describe("flavors", () => {
  test("product page lists twelve flavors without a parlor explorer", async ({
    page,
  }) => {
    await page.goto("/product");

    await expect(
      page.getByRole("heading", { name: /twelve original fruit flavors/i }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Berry", exact: true })).toHaveCount(0);

    for (const slug of flavorSlugs) {
      await expect(
        page.locator(`a[href="/flavors/${slug}"]`),
      ).toBeVisible();
    }
  });

  test("flavor listing redirects to product", async ({ page }) => {
    await page.goto("/flavors");
    await expect(page).toHaveURL(/\/product$/);
  });

  test("flavor detail shows a product sheet and full nutrition facts", async ({
    page,
  }) => {
    await page.goto("/flavors/mango");

    await expect(page.getByRole("heading", { level: 1, name: "Mango" })).toBeVisible();
    await expect(page.getByRole("link", { name: "All flavors" })).toBeVisible();
    await expect(
      page.getByText(
        "Ripe mango shines in this cream-less frozen scoop — golden, tropical, and juicy from the first spoonful.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.getByText(/original documented lineup/i)).toHaveCount(0);
    await expect(page.getByText(/rights-cleared product photo/i)).toHaveCount(0);
    await expect(page.getByText(/commercial product label/i)).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "Nutrition Facts" }),
    ).toBeVisible();
    await expect(page.getByText("Calories", { exact: true })).toBeVisible();
    await expect(page.getByText("Total Sugars")).toBeVisible();
    await expect(page.getByText("Includes Added Sugars")).toHaveCount(0);
    await expect(page.getByText("Vitamin D")).toHaveCount(0);
    await expect(page.getByText("Potassium")).toBeVisible();
    await expect(page.getByText(/pending verification/i)).toHaveCount(0);
    await expect(page.getByText(/optional nutrients/i)).toHaveCount(0);
    await expect(
      page.getByText("Nutrition Information — 2026 FDA Format", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Presented using current FDA nutrition labeling standards. Based on historical laboratory data; current formulation verification is pending.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.getByText("Nutrient source", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Verification status", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Laboratory analysis date", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Labeling standard", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Calculation date", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Formulation version", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Report number", { exact: true })).toHaveCount(0);
    await expect(page.getByText("20080318F", { exact: true })).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "Compare all flavor panels" }),
    ).toHaveAttribute("href", "/product?flavor=mango#nutrition");

    await page.getByRole("link", { name: "Compare all flavor panels" }).click();
    await expect(page).toHaveURL(/\/product\?flavor=mango/);
    await expect(
      page.locator("#nutrition").getByRole("link", { name: "Mango", exact: true }),
    ).toHaveAttribute("aria-current", "true");
  });

  test("all flavor slugs render a heading", async ({ page }) => {
    for (const slug of flavorSlugs) {
      await page.goto(`/flavors/${slug}`);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.getByRole("link", { name: "All flavors" })).toBeVisible();
    }
  });
});