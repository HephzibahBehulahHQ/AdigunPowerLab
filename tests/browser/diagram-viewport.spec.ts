import { expect, test } from "./fixtures";
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [768, 768],
  [1280, 568],
  [1920, 568],
  [1280, 900],
  [1920, 1080],
  [2048, 1152],
]) {
  test(`native diagram canvas and editable drawers fit ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/#/diagram");
    await expect(page.locator(".save-badge")).toContainText("Saved locally");
    const canvas = page.locator(".topology-viewport"),
      footer = page.locator(".powerlab-company-footer");
    const c = (await canvas.boundingBox())!,
      f = (await footer.boundingBox())!;
    expect(c.x).toBeGreaterThanOrEqual(0);
    expect(c.x + c.width).toBeLessThanOrEqual(width + 1);
    expect(c.height).toBeGreaterThanOrEqual(160);
    expect(c.y + c.height).toBeLessThanOrEqual(f.y + 1);
    const grid = (await page.locator(".topology-grid").boundingBox())!;
    expect(c.y + c.height).toBeLessThanOrEqual(grid.y + grid.height + 1);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollHeight <= innerHeight + 1 &&
          document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    const controls = page.locator("#diagram-controls-body"),
      inspector = page.locator("#diagram-native-inspector");
    if (width <= 900 || height <= 700) {
      await expect(controls).toBeHidden();
      await expect(inspector).toBeHidden();
      await page
        .getByRole("button", { name: "Diagram settings", exact: true })
        .click();
      await expect(controls).toBeVisible();
    }
    await controls
      .getByRole("button", { name: "Add board", exact: true })
      .click();
    const modal = page.getByRole("dialog", { name: "Add board", exact: true });
    await expect(modal).toBeVisible();
    await modal
      .getByLabel("New object name", { exact: true })
      .fill("Viewport board");
    await modal
      .getByRole("button", { name: "Preview addition", exact: true })
      .click();
    const review = page.getByRole("dialog", {
      name: "Review project changes",
      exact: true,
    });
    await expect(review).toBeVisible();
    await review
      .getByRole("button", { name: "Apply reviewed changes", exact: true })
      .click();
    await expect(page.locator(".topology-viewport")).toContainText(
      "Viewport board",
    );
    if (width <= 900 || height <= 700) {
      await page.keyboard.press("Escape");
      await expect(controls).toBeHidden();
    }
    await page.locator(".topology-node").first().click();
    await expect(inspector).toBeVisible();
    if (width <= 900 || height <= 700) {
      const b = (await inspector.boundingBox())!;
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width).toBeLessThanOrEqual(width + 1);
      expect(b.y + b.height).toBeLessThanOrEqual(f.y + 1);
      await inspector
        .getByRole("button", { name: "Close", exact: true })
        .click();
      await expect(inspector).toBeHidden();
    }
  });
}
