import { expect, test } from "./fixtures";
import { readFile } from "node:fs/promises";

test("three-phase neutral teaching cases export actual results without changing the transmission worksheet", async ({
  page,
}) => {
  await page.goto("/#POWERGRID");
  const power = page.getByLabel("Transmitted real power (MW)", { exact: true });
  await power.fill("42");
  const lesson = page.locator('[aria-labelledby="pg-neutral-title"]');
  await expect(lesson.locator('[data-neutral-result="neutral"]')).toHaveText(
    "0 A",
  );
  await expect(lesson.locator('[data-neutral-result="sum"]')).toHaveText(
    "30 A",
  );
  await lesson
    .getByRole("button", { name: "Unequal loads", exact: true })
    .click();
  await expect(lesson.locator('[data-neutral-result="neutral"]')).toHaveText(
    "8.66 A",
  );
  await expect(lesson.getByRole("img")).toHaveAttribute(
    "aria-label",
    /phasors/,
  );
  const pending = page.waitForEvent("download");
  await lesson
    .getByRole("button", { name: "Export neutral experiment JSON" })
    .click();
  const report = JSON.parse(
    await readFile(await (await pending).path(), "utf8"),
  );
  expect(report.rmsCurrentsA).toEqual([10, 5, 0]);
  expect(report.phaseAnglesDegrees).toEqual([0, -120, 120]);
  expect(report.results.neutralA).toBeCloseTo(Math.sqrt(75));
  expect(report.nativeTool).toBe("T28");
  expect(report.harmonicsIncluded).toBe(false);
  await expect(power).toHaveValue("42");
  await lesson.getByRole("button", { name: "30 A", exact: true }).click();
  await expect(lesson.getByRole("status")).toContainText("Try again");
  await lesson.getByRole("button", { name: "0 A", exact: true }).click();
  await expect(lesson.getByRole("status")).toContainText("Correct");
  await lesson.locator('input[type="number"]').first().fill("");
  await expect(lesson.locator('[data-neutral-result="neutral"]')).toHaveCount(
    0,
  );
  await expect(
    lesson.getByText("Enter 0 to 100 A for each phase.", { exact: true }),
  ).toBeVisible();
  await expect(
    lesson.getByRole("button", { name: "Export neutral experiment JSON" }),
  ).toHaveCount(0);
  await expect(power).toHaveValue("42");
});

test("neutral phasors and native inputs remain usable across four languages on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#POWERGRID");
  const lesson = page.locator('[aria-labelledby="pg-neutral-title"]');
  for (const locale of ["en", "de", "yo", "pcm"]) {
    await page.locator(".language-select").selectOption(locale);
    await lesson.scrollIntoViewIfNeeded();
    const inputs = lesson.locator('input[type="number"]');
    await inputs.nth(0).fill("10");
    await inputs.nth(1).fill("0");
    await inputs.nth(2).fill("0");
    await expect(lesson.locator('[data-neutral-result="neutral"]')).toHaveText(
      "10 A",
    );
    await expect(lesson.getByRole("img")).toBeVisible();
    expect(
      await inputs
        .first()
        .evaluate((element: HTMLInputElement) =>
          element.labels?.[0]?.textContent?.trim(),
        ),
    ).toBeTruthy();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      ),
    ).toBe(true);
    await inputs.first().focus();
    await page.keyboard.press("Tab");
    await expect(inputs.nth(1)).toBeFocused();
  }
});
