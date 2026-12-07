import { test, expect } from "./fixtures";

test("phone-width PowerGrid toolbar keeps the save and export controls named", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#POWERGRID");
  const toolbar = page.locator(".workspace-toolbar");
  await expect(
    toolbar.getByRole("button", { name: "Save", exact: true }),
  ).toBeVisible();
  await expect(
    toolbar.getByRole("button", { name: "Export project", exact: true }),
  ).toBeVisible();
});

test("load dialog keeps keyboard focus inside and restores the opening control", async ({
  page,
}) => {
  await page.goto("/#/overview");
  const open = page.getByRole("button", { name: "Add load", exact: true });
  await open.click();
  const dialog = page.getByRole("dialog", { name: "Add load", exact: true });
  await expect(
    dialog.getByRole("textbox", { name: "Name", exact: true }),
  ).toBeFocused();
  await dialog
    .getByRole("textbox", { name: "Name", exact: true })
    .fill("Unfinished keyboard draft");
  await page.keyboard.press("Control+k");
  await expect(
    dialog.getByRole("textbox", { name: "Name", exact: true }),
  ).toHaveValue("Unfinished keyboard draft");
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toHaveCount(0);
  const close = dialog.getByRole("button", { name: "Close", exact: true });
  const submit = dialog.getByRole("button", { name: "Add load", exact: true });
  await submit.focus();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(submit).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
});

test("command search shortcuts open and restore keyboard focus", async ({
  page,
}) => {
  await page.goto("/#/overview");
  const opener = page.getByRole("button", { name: "Add load", exact: true });
  const dialog = page.getByRole("dialog", { name: "Search", exact: true });
  const search = dialog.getByPlaceholder("Search tools, loads and pages", {
    exact: true,
  });

  for (const shortcut of ["Control+k", "Meta+k"]) {
    await opener.focus();
    await page.keyboard.press(shortcut);
    await expect(dialog).toBeVisible();
    await expect(search).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  }
});

test("navigation width has a keyboard alternative to dragging", async ({
  page,
}) => {
  await page.goto("/#/overview");
  const separator = page.getByRole("separator", {
    name: "Navigation width",
    exact: true,
  });
  await separator.focus();
  const initial = Number(await separator.getAttribute("aria-valuenow"));
  await page.keyboard.press("ArrowRight");
  await expect(separator).toHaveAttribute(
    "aria-valuenow",
    String(initial + 10),
  );
  await page.keyboard.press("Home");
  await expect(separator).toHaveAttribute(
    "aria-valuenow",
    (await separator.getAttribute("aria-valuemin"))!,
  );
  await page.keyboard.press("End");
  await expect(separator).toHaveAttribute(
    "aria-valuenow",
    (await separator.getAttribute("aria-valuemax"))!,
  );
});
