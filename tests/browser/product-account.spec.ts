import { expect, test, type Page } from "@playwright/test";

const production = "https://adigunpowerlab.hephzibahbehulah.com";

test.use({ serviceWorkers: "block" });

async function serveAccountPage(
  page: Page,
  baseURL: string | undefined,
  remainingMs: number,
) {
  await page.route(`${production}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/account") {
      const body = route.request().postDataJSON();
      if (body.allowStart === true) {
        expect(body).toEqual({ step: "guest", allowStart: true });
        expect(new URL(page.url()).hash).not.toBe("");
        expect(new URL(page.url()).hash).not.toBe("#top");
      } else expect(body).toEqual({ step: "guest" });
      await route.fulfill({ json: { step: "guest", remainingMs } });
      return;
    }
    const localUrl = new URL(`${url.pathname}${url.search}`, baseURL);
    const response = await route.fetch({ url: localUrl.href });
    await route.fulfill({ response });
  });
}

test("the production Account control stays visible and opens sign-in", async ({
  page,
  baseURL,
}) => {
  await serveAccountPage(page, baseURL, 240_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(production);
  const header = page.getByRole("banner");
  const account = header.getByRole("button", {
    name: "Account",
    exact: true,
  });
  await expect(account.getByText("Account", { exact: true })).toBeVisible();
  await expect(account.locator("svg")).toBeVisible();
  const powergrid = header.getByRole("button", {
    name: "POWERGRID LAB",
    exact: true,
  });
  for (const width of [1440, 768, 450, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(account).toBeInViewport({ ratio: 1 });
    await expect(powergrid).toBeInViewport({ ratio: 1 });
    const accountBounds = await account.boundingBox();
    const powergridBounds = await powergrid.boundingBox();
    expect(accountBounds!.x + accountBounds!.width).toBeLessThanOrEqual(
      powergridBounds!.x,
    );
  }
  await account.click();
  const dialog = page.getByRole("dialog", { name: "AdigunPowerLab account" });
  await expect(dialog.getByLabel("Email", { exact: true })).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Send email code" }),
  ).toBeVisible();
});

test("the automatically opened sign-in dialog also shows the Account icon", async ({
  page,
  baseURL,
}) => {
  await serveAccountPage(page, baseURL, 0);
  await page.goto(`${production}/#studio`);
  const dialog = page.getByRole("dialog", { name: "AdigunPowerLab account" });
  await expect(dialog.getByRole("heading").locator("svg")).toBeVisible();
  await expect(dialog.getByLabel("Email", { exact: true })).toBeVisible();
});

test("the free landing does not start or lock a guest trial and one account dialog survives Studio entry", async ({
  page,
  baseURL,
}) => {
  const calls: { step: string; allowStart?: boolean }[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/account")
      calls.push(request.postDataJSON());
  });
  await serveAccountPage(page, baseURL, 240000);
  await page.goto(production);
  await expect(page.locator(".powerlab-landing")).toBeVisible();
  await expect.poll(() => calls.length).toBe(1);
  expect(calls).toEqual([{ step: "guest" }]);
  expect(
    await page.locator("#root").evaluate((node) => (node as HTMLElement).inert),
  ).toBe(false);
  await expect(
    page.getByRole("dialog", { name: "AdigunPowerLab account" }),
  ).not.toBeVisible();
  await page.setViewportSize({ width: 320, height: 900 });
  await page
    .locator(".powerlab-landing-header")
    .getByRole("link", { name: "Open Studio →", exact: true })
    .click();
  await expect
    .poll(() => calls.filter((call) => call.allowStart === true).length)
    .toBe(1);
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
    await expect(link).toBeInViewport({ ratio: 1 });
  }
  await expect(
    page
      .locator(".topbar")
      .getByRole("button", { name: "Account", exact: true }),
  ).toBeInViewport({ ratio: 1 });
  await expect(
    page
      .locator(".topbar")
      .getByRole("button", { name: "POWERGRID LAB", exact: true }),
  ).toBeInViewport({ ratio: 1 });
  await expect(page.locator("dialog.product-account")).toHaveCount(1);
  await page.locator(".powerlab-company-footer>a").click();
  await expect(page.locator(".powerlab-landing")).toBeVisible();
  expect(
    await page.locator("#root").evaluate((node) => (node as HTMLElement).inert),
  ).toBe(false);
  await expect(page.locator("dialog.product-account")).toHaveCount(1);
});
