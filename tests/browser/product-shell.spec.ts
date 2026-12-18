import { expect, test } from "./fixtures";
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [568, 320],
  [844, 390],
  [768, 900],
  [1440, 900],
]) {
  test(`landing and native Studio preserve five brands and a fixed viewport at ${width}×${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/?cinema=0");
    await expect(
      page.getByRole("heading", { name: "From power station to socket." }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollHeight <= innerHeight &&
          document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const preview = page.locator(".powerlab-landing-preview");
    for (const control of await preview.locator("input, button").all()) {
      const box = await control.boundingBox();
      if (!box) continue;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(
        (await page.locator(".powerlab-landing-footer").boundingBox())!.y + 1,
      );
    }
    await preview
      .getByRole("button", { name: "Unequal loads", exact: true })
      .click();
    await expect(preview.locator('[data-neutral-result="neutral"]')).toHaveText(
      "8.66 A",
    );
    await page
      .locator(".powerlab-landing-header")
      .getByRole("link", { name: "Open Studio →", exact: true })
      .click();
    await expect(page).toHaveURL(/#\/diagram$/);
    await expect(page.locator(".app")).toBeVisible();
    for (const name of [
      "Elektroniker",
      "Trading",
      "AI",
      "Evangelist",
      "Politics",
    ]) {
      const link = page
        .locator(".topbar")
        .getByRole("link", { name, exact: true });
      await expect(link).toBeVisible();
      const box = (await link.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
    }
    const footer = page.locator(".powerlab-company-footer");
    await expect(footer.locator(".powerlab-company-links a")).toHaveCount(9);
    await footer.locator(".powerlab-company-links a").last().focus();
    expect(
      Math.round(
        (await footer.boundingBox())!.y + (await footer.boundingBox())!.height,
      ),
    ).toBe(height);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollHeight <= innerHeight + 1 &&
          document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    await page.goBack();
    await expect(page.locator(".powerlab-landing")).toBeVisible();
    await page.reload();
    await expect(page.locator(".powerlab-landing")).toBeVisible();
  });
}
test("all landing paths enter existing native tools and four locales retain the real experiment", async ({
  page,
}) => {
  await page.goto("/?cinema=0");
  for (const locale of ["en", "de", "yo", "pcm"]) {
    await page.locator(".language-select").selectOption(locale);
    await expect(page.locator(".powerlab-landing")).toHaveAttribute(
      "lang",
      locale,
    );
    const inputs = page.locator(
      '.powerlab-landing-preview input[type="number"]',
    );
    await inputs.nth(0).fill("10");
    await inputs.nth(1).fill("0");
    await inputs.nth(2).fill("0");
    await expect(
      page.locator('.powerlab-landing-preview [data-neutral-result="neutral"]'),
    ).toHaveText("10 A");
  }
  for (const href of ["#POWERGRID", "#/diagram", "#/loads", "#/reports"]) {
    await page.locator(".powerlab-landing-footer > button").first().click();
    await expect(page.locator(".powerlab-path-dialog")).toBeVisible();
    await page.locator(`.powerlab-landing-paths a[href="${href}"]`).click();
    await expect(page.locator(".app")).toBeVisible();
    expect(new URL(page.url()).hash).toBe(href);
    await page.locator(".powerlab-company-footer>a").click();
    await expect(page.locator(".powerlab-landing")).toBeVisible();
  }
  await page.goto("/?cinema=0#studio");
  await expect(page.locator(".app")).toBeVisible();
  await page.reload();
  await expect(page.locator(".app")).toBeVisible();
});

for (const [width, height] of [
  [568, 320],
  [320, 568],
]) {
  test(`German neutral readings keep export and help clear of the footer at ${width}×${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/?cinema=0");
    await page.locator(".language-select").selectOption("de");
    const preview = page.locator(".powerlab-landing-preview");
    const footer = (await page
      .locator(".powerlab-landing-footer")
      .boundingBox())!;
    for (const control of await preview.locator("input, button").all()) {
      const box = await control.boundingBox();
      if (!box) continue;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(footer.y + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(
        (await preview.locator(".pg-neutral-compact").boundingBox())!.y +
          (await preview.locator(".pg-neutral-compact").boundingBox())!.height +
          1,
      );
      expect(
        await control.evaluate((e) => e.scrollHeight <= e.clientHeight + 1),
      ).toBe(true);
    }
    await preview
      .getByRole("button", { name: "Nur eine Phase", exact: true })
      .click();
    await expect(preview.locator('[data-neutral-result="neutral"]')).toHaveText(
      "10 A",
    );
    await preview.locator(".neutral-help").click();
    await expect(page.locator(".neutral-help-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".neutral-help-dialog")).not.toBeVisible();
  });
}

for (const width of [1440, 390]) {
  test(`language, theme and meaningful native search persist across landing and Studio at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?cinema=0");
    await page
      .locator('.powerlab-landing-header button[aria-label="Change theme"]')
      .click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.locator(".language-select").selectOption("de");
    await page.reload();
    await expect(page.locator(".language-select")).toHaveValue("de");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.locator(".powerlab-open-studio").click();
    await expect(page.locator(".topbar .language-select")).toHaveValue("de");
    await page.locator(".topbar .language-select").selectOption("en");
    if (width < 800) {
      await page
        .getByRole("button", { name: "Open navigation", exact: true })
        .click();
      await page.locator(".native-theme-launch").click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await page.locator(".native-search-launch").click();
    } else {
      await page.locator(".powerlab-settings-launch").click();
      await page.getByLabel("Theme", { exact: true }).selectOption("dark");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await page.locator(".topbar .command-button").click();
    }
    const search = page.getByPlaceholder("Search tools, loads and pages");
    await search.fill("T01");
    await page.getByRole("button", { name: /^T01 ·/ }).click();
    await expect(page.locator(".tool-workspace h2")).toHaveText("Ohm’s law");
    await expect(
      page.locator(".tool-workspace form").getByLabel(/^Voltage/),
    ).toBeVisible();
    await page.locator(".powerlab-company-footer>a").click();
    await page.reload();
    await expect(page.locator(".powerlab-landing")).toBeVisible();
    await expect(page.locator(".language-select")).toHaveValue("en");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
}
