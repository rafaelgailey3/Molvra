import { test, expect, type Page } from "@playwright/test";
import { MATERIAL_COMPONENTS } from "../src/data/materials";

/**
 * Interaction tests for the MOLVRA experience.
 *
 * The suite drives the real WebGL path (software GL in CI) and uses the
 * read-only `window.__molvra.state()` hook for deterministic assertions
 * about modes, explode/x-ray amounts and camera offsets.
 */

type MolvraState = {
  loaded: boolean;
  stageIndex: number;
  mode: string;
  selectedId: string | null;
  reducedMotion: boolean;
  explode: number;
  xray: number;
  camera: { theta: number; phi: number; zoom: number };
};

declare global {
  interface Window {
    __molvra?: { state: () => MolvraState };
  }
}

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    // The HEAD probe for the optional production GLB 404s by design; the
    // browser logs that as a resource console error.
    if (msg.location()?.url?.includes("/models/molvra-cleat.glb")) return;
    errors.push(`console.error: ${msg.text()}`);
  });
  return errors;
}

function collectBrokenRequests(page: Page): string[] {
  const broken: string[] = [];
  page.on("response", (res) => {
    // The HEAD probe for the optional production GLB is expected to 404
    // while the procedural proxy is in use.
    if (res.status() >= 400 && !res.url().includes("/models/molvra-cleat.glb")) {
      broken.push(`${res.status()} ${res.url()}`);
    }
  });
  return broken;
}

async function waitForExperience(page: Page) {
  await page.goto("/");
  // First wait for the experience to hydrate and render its first frame —
  // only then is the loader's lifecycle meaningful (checking the loader
  // first races against its own mount).
  await page.waitForFunction(() => window.__molvra?.state().loaded === true, {
    timeout: 45_000,
  });
  // Then wait for the loader to finish its fade and unmount.
  await expect(page.locator(".loader")).toHaveCount(0, { timeout: 30_000 });
}

async function molvraState(page: Page): Promise<MolvraState> {
  return page.evaluate(() => window.__molvra!.state());
}

/** Rough content heuristic: a PNG of a near-empty region compresses tiny. */
async function canvasSnapshot(page: Page): Promise<Buffer> {
  const canvas = page.locator("canvas").first();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("canvas has no bounding box");
  return page.screenshot({
    clip: {
      x: box.x + box.width * 0.25,
      y: box.y + box.height * 0.25,
      width: Math.max(64, box.width * 0.5),
      height: Math.max(64, box.height * 0.5),
    },
  });
}

async function settleFrames(page: Page, ms = 1200) {
  await page.waitForTimeout(ms);
}

test.describe("MOLVRA experience", () => {
  test.skip(({ isMobile }) => isMobile, "desktop suite");

  test("1+2+3: loads with the loading state, then the shoe, without errors or broken assets", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    const broken = collectBrokenRequests(page);

    await page.goto("/");
    // Loading state appears (before the first canvas frame completes it).
    // Generous timeout: on a cold dev server the first page compile is slow.
    await expect(
      page.getByRole("status", { name: /Loading the MOLVRA experience/i }),
    ).toBeVisible({ timeout: 30_000 });

    await expect(page.locator(".loader")).toHaveCount(0, { timeout: 45_000 });
    await page.waitForFunction(
      () => window.__molvra?.state().loaded === true,
      { timeout: 30_000 },
    );

    // Shoe canvas is visible and sized
    const canvas = page.locator("canvas").first();
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box!.width).toBeGreaterThan(300);
    expect(box!.height).toBeGreaterThan(300);

    // Exact tagline, exact logo
    await expect(
      page.getByRole("heading", { name: "Made to fit your game" }).first(),
    ).toBeVisible();
    await expect(page.getByLabel("MOLVRA home")).toBeVisible();

    expect(errors).toEqual([]);
    expect(broken).toEqual([]);
  });

  test("4: canvas remains visible while scrolling the whole story", async ({
    page,
  }) => {
    await waitForExperience(page);
    for (const frac of [0.2, 0.45, 0.7, 0.95]) {
      await page.evaluate(
        (f) =>
          window.scrollTo({
            top:
              (document.getElementById("molvra-story")!.scrollHeight -
                window.innerHeight) *
              f,
            behavior: "instant" as ScrollBehavior,
          }),
        frac,
      );
      await settleFrames(page, 700);
      const canvas = page.locator("canvas").first();
      await expect(canvas).toBeVisible();
      const box = await canvas.boundingBox();
      expect(box!.height).toBeGreaterThan(300);
    }
  });

  test("5+12: drag rotates the model; Reset restores the default camera", async ({
    page,
  }) => {
    await waitForExperience(page);
    const before = await molvraState(page);

    const canvas = page.locator("canvas").first();
    const box = (await canvas.boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 260, cy - 40, { steps: 12 });
    await page.mouse.up();
    await settleFrames(page, 400);

    // The drag must move the azimuth far beyond anything idle auto-rotation
    // could contribute in this window (~0.02 rad/s).
    const after = await molvraState(page);
    expect(Math.abs(after.camera.theta - before.camera.theta)).toBeGreaterThan(
      0.3,
    );

    await page.getByRole("button", { name: "Reset" }).click();
    await settleFrames(page, 500);
    const reset = await molvraState(page);
    // Idle auto-rotation restarts immediately after reset, so allow a
    // small azimuth; zoom and mode must be exactly restored.
    expect(Math.abs(reset.camera.theta)).toBeLessThan(
      Math.abs(after.camera.theta) / 2,
    );
    expect(Math.abs(reset.camera.zoom - 1)).toBeLessThan(0.02);
    expect(reset.mode).toBe("exterior");
  });

  test("6+7: material labels appear with the view angle; hover reveals the explanation", async ({
    page,
  }) => {
    await waitForExperience(page);
    // Explorer stage
    await page.evaluate(() =>
      window.scrollTo({
        top: window.innerHeight * 2.5,
        behavior: "instant" as ScrollBehavior,
      }),
    );
    await page.waitForFunction(
      () => window.__molvra?.state().stageIndex === 2,
      { timeout: 15_000 },
    );
    await settleFrames(page, 2500);

    const visibleLabels = page.locator('.label-node[data-visible="true"]');
    await expect
      .poll(async () => visibleLabels.count(), { timeout: 15_000 })
      .toBeGreaterThan(0);
    // Angle-aware cap: at most 5 labels at once
    expect(await visibleLabels.count()).toBeLessThanOrEqual(5);

    const firstCard = visibleLabels.first().locator(".label-card");
    const copy = firstCard.locator(".label-card-copy");
    await firstCard.hover();
    await expect(copy).toBeVisible();
    const copyText = (await copy.textContent())!.trim();
    expect(copyText.length).toBeGreaterThan(10);
  });

  test("8: every material explanation is eight words or fewer", async () => {
    expect(MATERIAL_COMPONENTS).toHaveLength(16);
    for (const comp of MATERIAL_COMPONENTS) {
      const words = comp.shortDescription
        .replace(/[.,]/g, "")
        .split(/\s+/)
        .filter(Boolean);
      expect
        .soft(words.length, `${comp.title}: "${comp.shortDescription}"`)
        .toBeLessThanOrEqual(8);
    }
  });

  test("9+10+11: x-ray reveals internals, exploded separates, exterior restores", async ({
    page,
  }) => {
    await waitForExperience(page);
    await page.evaluate(() =>
      window.scrollTo({
        top: window.innerHeight * 2.5,
        behavior: "instant" as ScrollBehavior,
      }),
    );
    await settleFrames(page, 800);
    const baseline = await canvasSnapshot(page);

    await page.getByRole("button", { name: "X-Ray" }).click();
    await page.waitForFunction(
      () => (window.__molvra?.state().xray ?? 0) > 0.85,
      { timeout: 10_000 },
    );
    const xrayShot = await canvasSnapshot(page);
    expect(Buffer.compare(baseline, xrayShot)).not.toBe(0);

    await page.getByRole("button", { name: "Exploded" }).click();
    await page.waitForFunction(
      () => (window.__molvra?.state().explode ?? 0) > 0.85,
      { timeout: 10_000 },
    );
    const explodedShot = await canvasSnapshot(page);
    expect(Buffer.compare(xrayShot, explodedShot)).not.toBe(0);

    await page.getByRole("button", { name: "Exterior" }).click();
    await page.waitForFunction(
      () =>
        (window.__molvra?.state().explode ?? 1) < 0.05 &&
        (window.__molvra?.state().xray ?? 1) < 0.05,
      { timeout: 10_000 },
    );
  });

  test("13: shoe survives ten mode cycles", async ({ page }) => {
    const errors = collectErrors(page);
    await waitForExperience(page);
    await page.evaluate(() =>
      window.scrollTo({
        top: window.innerHeight * 2.5,
        behavior: "instant" as ScrollBehavior,
      }),
    );
    await settleFrames(page, 500);

    for (let i = 0; i < 10; i++) {
      await page.getByRole("button", { name: "X-Ray" }).click();
      await page.waitForTimeout(120);
      await page.getByRole("button", { name: "Exploded" }).click();
      await page.waitForTimeout(120);
      await page.getByRole("button", { name: "Exterior" }).click();
      await page.waitForTimeout(120);
    }
    await page.waitForFunction(
      () =>
        (window.__molvra?.state().explode ?? 1) < 0.1 &&
        (window.__molvra?.state().xray ?? 1) < 0.1,
      { timeout: 15_000 },
    );
    // The canvas still shows content (an empty region compresses tiny)
    await settleFrames(page, 800);
    const shot = await canvasSnapshot(page);
    expect(shot.length).toBeGreaterThan(2_000);
    expect(errors).toEqual([]);
    await expect(page.locator(".scene-error")).toHaveCount(0);
  });

  test("14: shoe remains after viewport resizes", async ({ page }) => {
    await waitForExperience(page);
    for (const size of [
      { width: 1920, height: 1080 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(size);
      await settleFrames(page, 900);
      const canvas = page.locator("canvas").first();
      await expect(canvas).toBeVisible();
      const shot = await canvasSnapshot(page);
      expect(shot.length).toBeGreaterThan(2_000);
    }
    await expect(page.locator(".scene-error")).toHaveCount(0);
  });

  test("component selection opens the info panel; Escape clears", async ({
    page,
  }) => {
    await waitForExperience(page);
    await page.evaluate(() =>
      window.scrollTo({
        top: window.innerHeight * 2.5,
        behavior: "instant" as ScrollBehavior,
      }),
    );
    await settleFrames(page, 2000);
    const label = page.locator('.label-node[data-visible="true"]').first();
    await expect(label).toBeVisible({ timeout: 15_000 });
    await label.locator(".label-card").click();
    await expect(page.locator(".info-panel")).toBeVisible();

    await page.locator('[role="application"]').press("Escape");
    await expect(page.locator(".info-panel")).toHaveCount(0);
  });

  test("material explorer lists all 16 components and focuses selections", async ({
    page,
  }) => {
    await waitForExperience(page);
    await page.getByRole("button", { name: "Inside Molvra" }).click();
    const explorer = page.getByRole("dialog", { name: /Inside Molvra/i });
    await expect(explorer).toBeVisible();
    const items = explorer.locator(".explorer-item");
    await expect(items).toHaveCount(16);

    await items.first().click();
    await expect(explorer.locator(".explorer-detail").first()).toBeVisible();
    const state = await molvraState(page);
    expect(state.selectedId).not.toBeNull();
  });

  test("technology, story and investor sections carry the exact copy", async ({
    page,
  }) => {
    await waitForExperience(page);
    await page
      .getByRole("heading", { name: "Three ideas. One boot." })
      .scrollIntoViewIfNeeded();
    await expect(page.getByText("Localized moldability")).toBeVisible();
    await expect(
      page.getByText(
        /MOLVRA was created to make personalized athletic comfort more accessible/,
      ),
    ).toBeVisible();
    await expect(
      page.getByText(/subject to prototype validation/i).first(),
    ).toBeVisible();
    // The retired slogan must be gone
    await expect(page.getByText(/Made to move with you/i)).toHaveCount(0);
  });
});

test.describe("MOLVRA reduced motion", () => {
  test.skip(({ isMobile }) => isMobile, "desktop suite");

  test("16: reduced motion loads a stable view and discrete stages", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await waitForExperience(page);
    const state = await molvraState(page);
    expect(state.reducedMotion).toBe(true);

    // Discrete stage switching via sentinels instead of scrubbed travel
    await page.evaluate(() =>
      window.scrollTo({
        top: window.innerHeight * 4.4,
        behavior: "instant" as ScrollBehavior,
      }),
    );
    await page.waitForFunction(
      () => (window.__molvra?.state().stageIndex ?? 0) >= 4,
      { timeout: 15_000 },
    );
    await expect(
      page.getByRole("heading", {
        name: /Only targeted fit zones adapt to the athlete/i,
      }),
    ).toBeVisible();
  });
});

test.describe("MOLVRA mobile", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile suite");

  test("15: touch controls and the label sheet work on mobile", async ({
    page,
  }) => {
    // Mobile + software WebGL + GLB decode is the slowest path in the suite.
    test.setTimeout(180_000);
    const errors = collectErrors(page);
    await waitForExperience(page);

    // Scroll to the explorer stage
    await page.evaluate(() =>
      window.scrollTo({
        top: window.innerHeight * 2.5,
        behavior: "instant" as ScrollBehavior,
      }),
    );
    await page.waitForFunction(
      () => window.__molvra?.state().stageIndex === 2,
      { timeout: 15_000 },
    );

    // Bottom sheet presents one label at a time
    const sheet = page.locator(".label-sheet");
    await expect(sheet).toBeVisible();
    const chips = sheet.locator(".label-chip");
    expect(await chips.count()).toBeGreaterThan(1);
    await chips.nth(1).tap();
    await expect(sheet.locator(".label-sheet-title")).not.toHaveText("");

    // Mode buttons are tappable
    await page.getByRole("button", { name: "X-Ray" }).tap();
    await page.waitForFunction(
      () => (window.__molvra?.state().xray ?? 0) > 0.5,
      { timeout: 10_000 },
    );

    // No horizontal overflow
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
});

test.describe("MOLVRA viewports", () => {
  test.skip(({ isMobile }) => isMobile, "desktop-driven viewport sweep");

  const SIZES = [
    { width: 1920, height: 1080 },
    { width: 1440, height: 900 },
    { width: 1366, height: 768 },
    { width: 1024, height: 768 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
  ];

  for (const size of SIZES) {
    test(`renders at ${size.width}×${size.height} without overflow`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await waitForExperience(page);
      const canvas = page.locator("canvas").first();
      await expect(canvas).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      await settleFrames(page, 800);
      await page.screenshot({
        path: `test-results/screens/viewport-${size.width}x${size.height}.png`,
      });
    });
  }
});
