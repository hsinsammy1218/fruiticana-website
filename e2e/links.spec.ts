import { test, expect } from "@playwright/test";
import { flavorSlugs, legalRoutes, primaryRoutes } from "./helpers";

const siteOrigin = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

test.describe("links and seo", () => {
  test("primary pages expose title, canonical, and JSON-LD", async ({ page }) => {
    for (const route of primaryRoutes) {
      await page.goto(route.path);
      await expect(page).toHaveTitle(route.title);
      const canonical = page.locator('link[rel="canonical"]');
      const expectedCanonical =
        route.path === "/" ? siteOrigin : `${siteOrigin}${route.path}`;
      await expect(canonical).toHaveAttribute("href", expectedCanonical);
      await expect(page.locator('script[type="application/ld+json"]').first()).toHaveCount(1);
    }
  });

  test("robots.txt and sitemap.xml are reachable", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBeTruthy();
    expect(await robots.text()).toMatch(/sitemap/i);

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    const xml = await sitemap.text();
    for (const path of ["/schools", "/product", "/about", "/resources", "/learn", "/contact"]) {
      expect(xml).toContain(path);
    }
    expect(xml).not.toMatch(/<loc>[^<]*\/nutrition<\/loc>/);
    expect(xml).not.toMatch(/<loc>[^<]*\/story<\/loc>/);
    expect(xml).not.toMatch(/<loc>[^<]*\/nutritional-analysis<\/loc>/);
    for (const slug of flavorSlugs) {
      expect(xml).toContain(`/flavors/${slug}`);
    }
  });

  test("internal links on home do not 404", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.locator("a[href^='/']").evaluateAll((anchors) =>
      [...new Set(anchors.map((anchor) => (anchor as HTMLAnchorElement).getAttribute("href") ?? ""))],
    );

    const unique = hrefs.filter((href) => href && !href.startsWith("/#") && href !== "#main");
    expect(unique.length).toBeGreaterThan(5);

    for (const href of unique) {
      const path = href.split("#")[0];
      const response = await request.get(path);
      expect(response.status(), path).toBeLessThan(400);
    }
  });

  test("resources labels school documents and publishes cleared PDFs", async ({
    page,
  }) => {
    await page.goto("/resources");
    await expect(
      page.getByRole("heading", { name: /documentation for school review/i }),
    ).toBeVisible();
    await expect(
      page.getByText("School documentation").first(),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /connecticut team nutrition pilot letter/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("img", {
        name: /connecticut state department of education letter/i,
      }).first(),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /download pdf/i })).toHaveCount(3);
    await expect(
      page.getByText(/downloadable original pdf is not published/i).first(),
    ).toBeVisible();
  });

  test("home has no page errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("legal pages are linked and render", async ({ page }) => {
    for (const route of legalRoutes) {
      await page.goto(route.path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(route.heading);
    }
  });
});
