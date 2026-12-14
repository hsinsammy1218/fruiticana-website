import { test, expect } from "@playwright/test";
import { expectNoHorizontalOverflow, viewports } from "./helpers";

async function openMobileMenu(page: import("@playwright/test").Page) {
  const open = page.getByRole("button", { name: "Open menu" });
  await expect(open).toBeVisible();
  await open.click();
  const dialog = page.getByRole("dialog", { name: "Site menu" });
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe("mobile menu @mobile", () => {
  test.use({ viewport: viewports.phone390 });

  test("opens, traps focus, and closes with Escape", async ({ page }) => {
    await page.goto("/");

    const open = page.getByRole("button", { name: "Open menu" });
    await expect(open).toBeVisible();
    await open.click();

    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await expect(open).toBeFocused();
  });

  test("navigates from a menu link and closes the drawer", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Our Story" }).click();

    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("dialog", { name: "Site menu" })).toBeHidden();
    await expect(
      page.getByRole("heading", { level: 1, name: /why fruiticana exists/i }),
    ).toBeVisible();
  });

  test("closes from the close button and the backdrop", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: "Close menu" }).click();
    await expect(page.getByRole("dialog", { name: "Site menu" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();

    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("dialog", { name: "Site menu" })).toBeVisible();
    await page.mouse.click(12, 400);
    await expect(page.getByRole("dialog", { name: "Site menu" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
  });

  test("open drawer shows links and Contact Us inside a full-height panel with scroll locked", async ({
    page,
  }) => {
    await page.goto("/");
    // Reproduce the sticky-header + backdrop-filter containing-block bug.
    await page.evaluate(() => window.scrollTo(0, 420));
    await page.waitForTimeout(150);

    const dialog = await openMobileMenu(page);

    await expect(dialog.getByRole("link", { name: "Home" })).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Our Story" })).toBeVisible();
    await expect(dialog.getByRole("link", { name: "For Schools" })).toBeVisible();
    await expect(dialog.getByRole("link", { name: /contact us/i })).toBeVisible();

    const geometry = await dialog.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return {
        top: rect.top,
        bottom: rect.bottom,
        height: rect.height,
        viewportHeight: window.innerHeight,
        bodyOverflow: getComputedStyle(document.body).overflow,
        rootOverflow: getComputedStyle(document.documentElement).overflow,
      };
    });

    expect(geometry.top).toBeLessThanOrEqual(1);
    expect(geometry.height).toBeGreaterThanOrEqual(geometry.viewportHeight - 2);
    expect(geometry.bottom).toBeGreaterThanOrEqual(geometry.viewportHeight - 2);
    expect(geometry.bodyOverflow).toBe("hidden");
    expect(geometry.rootOverflow).toBe("hidden");

    const scrollBefore = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollBefore);

    await expectNoHorizontalOverflow(page);

    await page.getByRole("button", { name: "Close menu" }).click();
    await expect(dialog).toBeHidden();
  });
});

test.describe("mobile menu compact phone @mobile", () => {
  test.use({ viewport: { width: 360, height: 640 } });

  test("full-height drawer keeps Contact Us inside the panel", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(150);

    const dialog = await openMobileMenu(page);

    const contact = dialog.getByRole("link", { name: /contact us/i });
    await expect(contact).toBeVisible();

    const inside = await contact.evaluate((el) => {
      const dialogEl = el.closest('[role="dialog"]');
      if (!dialogEl) return false;
      const link = el.getBoundingClientRect();
      const panel = dialogEl.getBoundingClientRect();
      return (
        link.top >= panel.top - 1 &&
        link.bottom <= panel.bottom + 1 &&
        link.left >= panel.left - 1 &&
        link.right <= panel.right + 1 &&
        panel.height >= window.innerHeight - 2
      );
    });
    expect(inside).toBe(true);

    await expectNoHorizontalOverflow(page);
  });
});
