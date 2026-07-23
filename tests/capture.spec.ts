import { test, expect } from "@playwright/test";

test("capture stage screenshots", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop capture only");
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto("/");
  await page.waitForFunction(() => (window as any).__molvra?.state().loaded === true, { timeout: 45_000 });
  await expect(page.locator(".loader")).toHaveCount(0, { timeout: 15_000 });
  const shot = (name: string) => page.screenshot({ path: `test-results/screens/stage-${name}.png` });

  await page.waitForTimeout(1500);
  await shot("1-hero");

  const go = (mult: number) => page.evaluate((m) => window.scrollTo({ top: window.innerHeight * m, behavior: "instant" as ScrollBehavior }), mult);

  await go(2.19); // explorer (stage 2)
  await page.waitForTimeout(3500);
  await shot("2-explorer-labels");

  await page.getByRole("button", { name: "X-Ray" }).click();
  await page.waitForTimeout(2500);
  await shot("3-xray");

  await page.getByRole("button", { name: "Exploded" }).click();
  await page.waitForTimeout(3000);
  await shot("4-exploded");

  await page.getByRole("button", { name: "Exterior" }).click();
  await page.waitForTimeout(2000);

  await go(3.94); // tech-mold (stage 4)
  await page.waitForTimeout(3000);
  const slider = page.getByLabel(/Heel molding/);
  await slider.fill("1");
  await page.waitForTimeout(1500);
  await shot("5-heel-mold");

  await go(4.81); // tech-platform (stage 5)
  await page.waitForTimeout(3500);
  await shot("6-sole");

  await go(5.69); // tech-comfort (stage 6)
  await page.waitForTimeout(3500);
  await shot("7-footbed");

  await go(6.9); // outro (stage 7)
  await page.waitForTimeout(3000);
  await shot("8-outro");

  // DOM sections
  await page.getByRole("heading", { name: "Three ideas. One boot." }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await shot("9-technology-story");
});
