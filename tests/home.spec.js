const { test, expect } = require("@playwright/test");

test.describe("Star Conflict editorial site", () => {
  test("desktop homepage renders core content and Steam CTA", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/Star Conflict Guide/i);
    await expect(page.locator("h1")).toHaveText("Star Conflict");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /free-to-play MMO space combat/i);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://starconflict.homes/");

    const heroSteamLink = page.locator("#overview .hero-actions").getByRole("link", { name: "Play Free on Steam" });

    await expect(page.getByText("Independent editorial fan guide.")).toBeVisible();
    await expect(heroSteamLink).toHaveAttribute(
      "href",
      /store\.steampowered\.com\/app\/212070\/Star_Conflict/
    );

    await expect(page.locator(".fact-card")).toHaveCount(5);
    await expect(page.locator(".pillar-card")).toHaveCount(4);
    await expect(page.locator(".media-card")).toHaveCount(3);
    await expect(page.locator(".faq-list details")).toHaveCount(4);

    await page.getByRole("link", { name: "Explore the Game" }).click();
    await expect(page.locator("#gameplay")).toBeInViewport();

    const imagesLoaded = await page.evaluate(() =>
      Array.from(document.images).every((image) => image.complete && image.naturalWidth > 0)
    );
    expect(imagesLoaded).toBe(true);

    const schemaTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
      nodes
        .map((node) => {
          try {
            return JSON.parse(node.textContent || "")["@type"];
          } catch {
            return null;
          }
        })
        .filter(Boolean)
    );
    expect(schemaTypes).toEqual(expect.arrayContaining(["VideoGame", "FAQPage"]));
  });

  test("mobile layout stays within viewport and faq remains usable", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true
    });
    const page = await context.newPage();

    await page.goto("/");

    const heroSteamLink = page.locator("#overview .hero-actions").getByRole("link", { name: "Play Free on Steam" });

    await expect(page.locator("h1")).toBeVisible();
    await expect(heroSteamLink).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    await page.getByRole("link", { name: "Media" }).click();
    await expect(page.locator("#media")).toBeInViewport();

    const firstFaq = page.locator(".faq-list details").first();
    await firstFaq.locator("summary").click();
    await expect(firstFaq).toHaveAttribute("open", "");

    await expect(heroSteamLink).toHaveAttribute("href", /store\.steampowered\.com\/app\/212070\/Star_Conflict/);

    await context.close();
  });

  test("technical seo assets and health endpoint stay reachable", async ({ request }) => {
    const [robotsResponse, sitemapResponse, healthResponse] = await Promise.all([
      request.get("/robots.txt"),
      request.get("/sitemap.xml"),
      request.get("/healthz")
    ]);

    expect(robotsResponse.ok()).toBe(true);
    await expect(robotsResponse.text()).resolves.toContain("Sitemap: https://starconflict.homes/sitemap.xml");

    expect(sitemapResponse.ok()).toBe(true);
    await expect(sitemapResponse.text()).resolves.toContain("<loc>https://starconflict.homes/</loc>");

    expect(healthResponse.ok()).toBe(true);
    await expect(healthResponse.json()).resolves.toEqual({ ok: true });
  });
});
