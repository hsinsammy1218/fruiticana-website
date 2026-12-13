import { test, expect } from "@playwright/test";

const pdfDocumentPages = [
  { slug: "fda-facility-registration", title: /u\.s\. fda facility registration/i },
  {
    slug: "aha-food-certification-letter",
    title: /american heart association program letter/i,
  },
  {
    slug: "ct-team-nutrition-letter",
    title: /connecticut team nutrition pilot letter/i,
  },
] as const;

const onSiteDocumentPages = [
  { slug: "product-information", title: /product information/i },
  { slug: "flavor-list", title: /original flavor list/i },
] as const;

test.describe("resources documentation", () => {
  test("documents on /resources link to their own readable page", async ({
    page,
  }) => {
    await page.goto("/resources");

    const readLinks = page.getByRole("link", {
      name: "Read the document",
      exact: true,
    });
    await expect(readLinks.first()).toBeVisible();
    expect(await readLinks.count()).toBeGreaterThanOrEqual(3);

    await readLinks.first().click();
    await expect(page).toHaveURL(/\/resources\/[a-z0-9-]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("img").first()).toBeVisible();
  });

  for (const doc of pdfDocumentPages) {
    test(`renders a readable page for ${doc.slug}`, async ({ page }) => {
      await page.goto(`/resources/${doc.slug}`);

      await expect(
        page.getByRole("heading", { level: 1, name: doc.title }),
      ).toBeVisible();
      await expect(page.getByRole("img").first()).toBeVisible();
      await expect(
        page.getByRole("link", { name: /back to all documentation/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: /open the full-size document image/i }),
      ).toBeVisible();

      const download = page.getByRole("link", { name: /download pdf/i }).first();
      await expect(download).toBeVisible();
      await expect(download).toHaveAttribute(
        "href",
        `/documents/${doc.slug}.pdf`,
      );
    });
  }

  for (const doc of onSiteDocumentPages) {
    test(`renders an on-site page for ${doc.slug}`, async ({ page }) => {
      await page.goto(`/resources/${doc.slug}`);

      await expect(
        page.getByRole("heading", { level: 1, name: doc.title }),
      ).toBeVisible();
      await expect(page.getByRole("img").first()).toBeVisible();
      await expect(
        page.getByText(/downloadable original pdf is not published/i),
      ).toBeVisible();
    });
  }

  test("legacy nutritional analysis URLs redirect to product flavors", async ({
    page,
  }) => {
    await page.goto("/resources/nutritional-analysis");
    await expect(page).toHaveURL(/\/product#flavors$/);

    await page.goto("/resources/laboratory-nutritional-analysis");
    await expect(page).toHaveURL(/\/product#flavors$/);
  });

  test("About documentation cards open the readable document pages", async ({
    page,
  }) => {
    await page.goto("/about");

    const fdaThumb = page.getByRole("link", {
      name: /read the document: u\.s\. fda facility registration/i,
    });
    await expect(fdaThumb).toHaveAttribute(
      "href",
      "/resources/fda-facility-registration",
    );

    await page
      .getByRole("link", { name: "Read the document", exact: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/resources\/[a-z0-9-]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});