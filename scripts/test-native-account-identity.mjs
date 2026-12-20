/** Actual product account controller and owner scopes; synthetic transport, not production acceptance. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import assert from "node:assert/strict";
import { chromium } from "playwright";
const controller = (
  await readFile(new URL("../src/product-account.js", import.meta.url), "utf8")
)
  .replace('import "./product-account.css";', "")
  .replace('"./storage/ownerScope"', '"/owner.js"');
const owner = stripTypeScriptTypes(
  await readFile(
    new URL("../src/storage/ownerScope.ts", import.meta.url),
    "utf8",
  ),
);
const server = createServer((req, res) => {
  res.setHeader(
    "content-type",
    req.url === "/owner.js" || req.url === "/account.js"
      ? "text/javascript"
      : "text/html",
  );
  res.end(
    req.url === "/owner.js"
      ? owner
      : req.url === "/account.js"
        ? controller
        : `<div id="root"><div class="app"><button id="account">Account</button></div></div><script type="module">import {mountProductAccount} from '/account.js';import * as owner from '/owner.js';window.owner=owner;mountProductAccount(document.querySelector('#account'));</script>`,
  );
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
});
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  let current = null;
  let challenge = 0;
  let releaseLogout;
  await context.route("**/api/account", async (route) => {
    const b = route.request().postDataJSON();
    if (b.step === "guest" || b.step === "session")
      return route.fulfill({
        json: current
          ? {
              step: "signed-in",
              remainingMs: 3600000,
              loginNonce: "synthetic-login-" + challenge,
              user: { id: current, is_anonymous: false },
            }
          : { step: "guest", remainingMs: 240000 },
      });
    if (b.step === "begin")
      return route.fulfill({
        json: { step: "verify", challengeId: `challenge-${++challenge}` },
      });
    if (b.step === "verify") {
      assert.equal(b.challengeId, `challenge-${challenge}`);
      current = challenge === 1 ? "verified-A" : "verified-B";
      return route.fulfill({
        json: {
          step: "signed-in",
          remainingMs: 3600000,
          loginNonce: "synthetic-login-" + challenge,
          user: { id: current, is_anonymous: false },
        },
      });
    }
    if (b.step === "sign-out") {
      await new Promise((r) => (releaseLogout = r));
      return route.fulfill({ json: { step: "signed-out" } }).catch(() => {});
    }
    throw Error("Unexpected request");
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(
    () => window.owner && !document.querySelector("#root").inert,
  );
  async function signIn() {
    await page.locator("#account").click();
    await page
      .getByLabel("Email", { exact: true })
      .fill("fixture@synthetic.invalid");
    await page
      .getByLabel("Password", { exact: true })
      .fill("synthetic-password123");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.getByLabel("Email code", { exact: true }).waitFor();
    const requestCount = challenge;
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await page.reload();
    await page.waitForFunction(
      () => window.owner && !document.querySelector("#root").inert,
    );
    await page.locator("#account").click();
    await page.getByLabel("Email code", { exact: true }).waitFor();
    assert.equal(challenge, requestCount);
    await page.getByLabel("Email code", { exact: true }).fill("123456");
    await page
      .getByRole("button", { name: "Verify email code", exact: true })
      .click();
    await page.waitForFunction(
      () => window.owner.currentOwnerScope().userId !== null,
    );
  }
  await signIn();
  const first = await page.evaluate(
    () => window.owner.currentOwnerScope().instance,
  );
  assert.equal(
    await page.evaluate(() => window.owner.currentOwnerScope().userId),
    "verified-A",
  );
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await page.locator("#account").click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.waitForFunction(
    () => window.owner.currentOwnerScope().userId === null,
  );
  assert.equal(
    await page.evaluate(() => document.querySelector("#root").inert),
    true,
  );
  // Server still returns A while logout has no acknowledgement.
  const peer = await context.newPage();
  await peer.goto(page.url());
  await peer.waitForFunction(
    () => window.owner && document.querySelector("#root").inert,
  );
  assert.equal(
    await peer.evaluate(() => window.owner.currentOwnerScope().userId),
    null,
  );
  await peer.close();
  await page.bringToFront();
  console.log(
    "PASS quota-full signout prevents old server identity restoration in a new tab",
  );
  await page
    .getByLabel("Email", { exact: true })
    .fill("second@synthetic.invalid");
  await page
    .getByLabel("Password", { exact: true })
    .fill("synthetic-password123");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByLabel("Email code", { exact: true }).fill("123456");
  await page
    .getByRole("button", { name: "Verify email code", exact: true })
    .click();
  await page.waitForFunction(
    () => window.owner.currentOwnerScope().userId === "verified-B",
  );
  releaseLogout?.();
  for (let focus = 0; focus < 3; focus++) {
    const statusResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/account") &&
        response.request().postDataJSON().step === "session",
    );
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await statusResponse;
    await page.waitForFunction(() => !document.querySelector("#root").inert);
    assert.equal(
      await page.evaluate(() => window.owner.currentOwnerScope().userId),
      "verified-B",
    );
  }
  await page.waitForTimeout(100);
  assert.equal(
    await page.evaluate(() => window.owner.currentOwnerScope().userId),
    "verified-B",
  );
  assert.notEqual(
    await page.evaluate(() => window.owner.currentOwnerScope().instance),
    first,
  );
  console.log(
    "PASS actual controller nonce, verified owner, immediate logout, A→B native scope switch and delayed logout acknowledgement (synthetic transport only)",
  );
  const limited = await context.newPage();
  await limited.route("**/api/account", (route) =>
    route.request().postDataJSON().step === "guest"
      ? route.fulfill({ json: { step: "guest", remainingMs: 240000 } })
      : route.fulfill({
          status: 429,
          headers: { "Retry-After": "17" },
          json: { error: "wait-and-retry" },
        }),
  );
  await limited.goto(`http://127.0.0.1:${server.address().port}/`);
  await limited.waitForFunction(
    () => window.owner && !document.querySelector("#root").inert,
  );
  await limited.locator("#account").click();
  await limited
    .getByLabel("Email", { exact: true })
    .fill("rate@synthetic.invalid");
  await limited
    .getByLabel("Password", { exact: true })
    .fill("synthetic-password123");
  await limited.getByRole("button", { name: "Sign in", exact: true }).click();
  await limited
    .getByRole("status")
    .filter({ hasText: "Retry-After: 17" })
    .waitFor();
  assert.equal(
    (await limited.getByRole("status").textContent()).includes("minute"),
    false,
  );
  console.log("PASS provider retry header retained without inventing a minute");
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
}
