import { expect, test } from "@playwright/test";

const production = "https://adigunpowerlab.hephzibahbehulah.com";

test.use({ serviceWorkers: "block" });

test("the production account icon opens sign-in during a guest trial", async ({
  page,
  baseURL,
}) => {
  await page.route(`${production}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/account") {
      expect(route.request().postDataJSON()).toEqual({ step: "guest" });
      await route.fulfill({ json: { step: "guest", remainingMs: 240_000 } });
      return;
    }
    const localUrl = new URL(`${url.pathname}${url.search}`, baseURL);
    const response = await route.fetch({ url: localUrl.href });
    await route.fulfill({ response });
  });

  await page.goto(production);
  const account = page.getByRole("banner").getByRole("button", {
    name: "Account",
    exact: true,
  });
  await expect(account.locator("svg")).toBeVisible();
  await account.click();
  const dialog = page.getByRole("dialog", { name: "AdigunPowerLab account" });
  await expect(dialog.getByLabel("Email", { exact: true })).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Send email code" }),
  ).toBeVisible();
});
