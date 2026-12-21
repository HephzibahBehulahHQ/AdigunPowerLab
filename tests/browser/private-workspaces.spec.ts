import { test, expect, type Page } from "@playwright/test";
const host = "https://adigunpowerlab.hephzibahbehulah.com";
type NativeSaveRace = {
  held: { owner: string | undefined; run: () => void }[];
  writes: { name: string; revision: number; id: string }[];
  holdAutosave: boolean;
  holdManual: boolean;
  releaseManual: (() => void) | null;
};
type RaceWindow = Window & { nativeSaveRace: NativeSaveRace };
test.use({ serviceWorkers: "block" });
test("synthetic transport: native named browser Save, picker cancellation and same-browser A→logout→B→A ownership", async ({
  page,
  baseURL,
}) => {
  test.setTimeout(120000);
  let owner: string | null = null,
    nonce = "",
    pendingEmail = "",
    sequence = 0;
  await page.addInitScript(() => {
    // Deliver an actual initial autosave after the named browser save commits,
    // while holding only its native completion acknowledgement. No data or
    // transaction result is fabricated; this controls the observed race order.
    const state: NativeSaveRace = ((
      window as unknown as RaceWindow
    ).nativeSaveRace = {
      held: [],
      writes: [],
      holdAutosave: true,
      holdManual: true,
      releaseManual: null,
    });
    const nativeTimeout = window.setTimeout.bind(window);
    Object.defineProperty(window, "setTimeout", {
      ...Object.getOwnPropertyDescriptor(window, "setTimeout"),
      value: (callback: TimerHandler, delay?: number, ...args: unknown[]) => {
        if (delay !== 450 || typeof callback !== "function")
          return nativeTimeout(callback, delay, ...args);
        const owner = document.getElementById("root")?.dataset.ownerInstance;
        return nativeTimeout(() => {
          if (state.holdAutosave)
            state.held.push({ owner, run: () => callback(...args) });
          else callback(...args);
        }, delay);
      },
    });
    const marked = new WeakSet<IDBTransaction>();
    const nativePut = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (
      value: unknown,
      key?: IDBValidKey,
    ) {
      if (
        this.name === "projects" &&
        this.transaction.db.name.includes(
          "11111111-1111-4111-a111-111111111111",
        )
      ) {
        const row = value as {
          id: string;
          project: { name: string; revision: number };
        };
        state.writes.push({
          name: row.project.name,
          revision: row.project.revision,
          id: row.id,
        });
        if (
          state.holdManual &&
          row.project.name === "A private native project"
        ) {
          state.holdManual = false;
          marked.add(this.transaction);
        }
      }
      return key === undefined
        ? nativePut.call(this, value)
        : nativePut.call(this, value, key);
    };
    const descriptor = Object.getOwnPropertyDescriptor(
      IDBTransaction.prototype,
      "oncomplete",
    );
    if (!descriptor?.set)
      throw new Error("Native completion instrumentation unavailable");
    Object.defineProperty(IDBTransaction.prototype, "oncomplete", {
      ...descriptor,
      set(this: IDBTransaction, callback: IDBTransaction["oncomplete"]) {
        descriptor.set!.call(
          this,
          typeof callback === "function"
            ? function (this: IDBTransaction, event: Event) {
                if (marked.has(this))
                  state.releaseManual = () => callback.call(this, event);
                else callback.call(this, event);
              }
            : callback,
        );
      },
    });
    Object.defineProperty(window, "showSaveFilePicker", {
      configurable: true,
      value: () =>
        Promise.reject(new DOMException("User cancelled", "AbortError")),
    });
  });
  await page.route(host + "/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname !== "/api/account") {
      const response = await route.fetch({
        url: new URL(url.pathname + url.search, baseURL).href,
      });
      await route.fulfill({ response });
      return;
    }
    const body = route.request().postDataJSON();
    if (body.step === "guest" || body.step === "session")
      return route.fulfill({
        json: owner
          ? {
              step: "signed-in",
              remainingMs: 3600000,
              loginNonce: nonce,
              user: { id: owner, is_anonymous: false },
            }
          : { step: "guest", remainingMs: 240000 },
      });
    if (body.step === "begin") {
      pendingEmail = body.email;
      nonce = "synthetic-" + ++sequence;
      return route.fulfill({ json: { step: "verify", challengeId: nonce } });
    }
    if (body.step === "verify") {
      expect(body.challengeId).toBe(nonce);
      owner = pendingEmail.startsWith("a@")
        ? "11111111-1111-4111-a111-111111111111"
        : "22222222-2222-4222-a222-222222222222";
      return route.fulfill({
        json: {
          step: "signed-in",
          remainingMs: 3600000,
          loginNonce: nonce,
          user: { id: owner, is_anonymous: false },
        },
      });
    }
    if (body.step === "sign-out") {
      owner = null;
      return route.fulfill({ json: { step: "signed-out" } });
    }
    if (body.step === "workspace") {
      expect(body.expectedUserId).toBe(owner);
      expect(body.expectedLoginNonce).toBe(nonce);
      return route.fulfill({
        json: {
          step: "workspace",
          data: {
            ok: true,
            ...(body.payload.operation === "profile-read"
              ? { profile: null }
              : { projects: [] }),
          },
        },
      });
    }
    throw Error("Unexpected synthetic request " + body.step);
  });
  await page.goto(host + "/#studio");
  await expect(page.locator(".app")).toBeVisible();
  const account = page.locator("dialog.product-account");
  async function signIn(email: string) {
    if (!(await account.isVisible()))
      await page.locator(".powerlab-account-launch").click();
    await account.getByLabel("Email", { exact: true }).fill(email);
    await account
      .getByLabel("Password", { exact: true })
      .fill("Synthetic fixture password123");
    await account.getByRole("button", { name: "Sign in", exact: true }).click();
    await account.getByLabel("Email code", { exact: true }).fill("123456");
    await account
      .getByRole("button", { name: "Verify email code", exact: true })
      .click();
    await expect(account).not.toBeVisible();
    await expect(page.locator("#root")).not.toHaveAttribute("inert", "");
  }
  await signIn("a@synthetic.invalid");
  await page.waitForFunction(() =>
    (window as unknown as RaceWindow).nativeSaveRace.held.some(
      (entry) =>
        entry.owner === document.getElementById("root")?.dataset.ownerInstance,
    ),
  );
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const save = page.getByRole("dialog", { name: "Save project", exact: true });
  await save
    .getByLabel("Project name", { exact: true })
    .fill("A private native project");
  await save
    .getByLabel("Choose a destination", { exact: true })
    .selectOption("browser");
  await save.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForFunction(
    () =>
      typeof (window as unknown as RaceWindow).nativeSaveRace.releaseManual ===
      "function",
  );
  await page.evaluate(() => {
    const state = (window as unknown as RaceWindow).nativeSaveRace;
    const initial = state.held.find(
      (entry) =>
        entry.owner === document.getElementById("root")?.dataset.ownerInstance,
    );
    if (!initial || !state.releaseManual)
      throw new Error("Native save race not captured");
    initial.run();
    state.holdAutosave = false;
    state.releaseManual();
  });
  await expect(save).not.toBeVisible();
  await expect(page.locator(".project-switch")).toContainText(
    "A private native project",
  );
  // A second acknowledged native Save drains the actual queue. Its audit must
  // never contain a rollback of the already acknowledged named revision.
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await save
    .getByLabel("Choose a destination", { exact: true })
    .selectOption("browser");
  await save.getByRole("button", { name: "Save", exact: true }).click();
  await expect(save).not.toBeVisible();
  await expect(page.locator(".save-badge")).toContainText("Saved locally");
  const writes = await page.evaluate(
    () => (window as unknown as RaceWindow).nativeSaveRace.writes,
  );
  expect(writes.length).toBeGreaterThan(0);
  const acknowledged = new Map<string, number>();
  for (const write of writes) {
    expect(write.revision).toBeGreaterThanOrEqual(
      acknowledged.get(write.id) ?? 0,
    );
    acknowledged.set(write.id, write.revision);
  }
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await save
    .getByLabel("Project name", { exact: true })
    .fill("Cancelled proposed name");
  await page.screenshot({
    path: test.info().outputPath("powerlab-native-save-desktop.png"),
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(save).toBeInViewport({ ratio: 1 });
  await page.screenshot({
    path: test.info().outputPath("powerlab-native-save-phone.png"),
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await save
    .getByLabel("Choose a destination", { exact: true })
    .selectOption("file");
  await save.getByRole("button", { name: "Save", exact: true }).click();
  await expect(save).toBeVisible();
  await expect(page.locator(".project-switch")).toContainText(
    "A private native project",
  );
  await save.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.evaluate(() => {
    Object.defineProperty(window, "showSaveFilePicker", {
      configurable: true,
      value: () => {
        window.dispatchEvent(new Event("focus"));
        return Promise.resolve({
          createWritable: async () => ({
            write: async (data: string) => {
              (
                window as unknown as { powerlabFileWritten: string }
              ).powerlabFileWritten = data;
            },
            close: async () => {
              (
                window as unknown as { powerlabFileClosed: boolean }
              ).powerlabFileClosed = true;
            },
          }),
        });
      },
    });
  });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await save
    .getByLabel("Choose a destination", { exact: true })
    .selectOption("file");
  await save.getByRole("button", { name: "Save", exact: true }).click();
  await expect(save).not.toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { powerlabFileClosed: boolean })
            .powerlabFileClosed,
      ),
    )
    .toBe(true);
  expect(
    JSON.parse(
      await page.evaluate(
        () =>
          (window as unknown as { powerlabFileWritten: string })
            .powerlabFileWritten,
      ),
    ).name,
  ).toBe("A private native project");
  await page.locator(".powerlab-account-launch").click();
  await account.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.locator(".project-switch")).not.toContainText(
    "A private native project",
  );
  await signIn("b@synthetic.invalid");
  await expect(page.locator(".project-switch")).not.toContainText(
    "A private native project",
  );
  await page.locator(".project-switch").click();
  await expect(page.getByRole("dialog")).not.toContainText(
    "A private native project",
  );
  await page.keyboard.press("Escape");
  await page.locator(".powerlab-account-launch").click();
  await account.getByRole("button", { name: "Sign out", exact: true }).click();
  await signIn("a@synthetic.invalid");
  await expect(page.locator(".project-switch")).toContainText(
    "A private native project",
  );
});

test("synthetic transport: explicit guest consent is private to A and imports only as a named browser copy", async ({
  page,
  baseURL,
}) => {
  test.setTimeout(120000);
  let owner: string | null = null,
    email = "",
    nonce = "",
    sequence = 0,
    cloudWrites = 0;
  await page.route(host + "/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname !== "/api/account") {
      const response = await route.fetch({
        url: new URL(url.pathname + url.search, baseURL).href,
      });
      return route.fulfill({ response });
    }
    const b = route.request().postDataJSON();
    if (b.step === "guest" || b.step === "session")
      return route.fulfill({
        json: owner
          ? {
              step: "signed-in",
              remainingMs: 3600000,
              loginNonce: nonce,
              user: { id: owner, is_anonymous: false },
            }
          : { step: "guest", remainingMs: 240000 },
      });
    if (b.step === "begin") {
      email = b.email;
      nonce = "guest-consent-" + ++sequence;
      return route.fulfill({ json: { step: "verify", challengeId: nonce } });
    }
    if (b.step === "verify") {
      expect(b.challengeId).toBe(nonce);
      owner = email.startsWith("a@")
        ? "11111111-1111-4111-a111-111111111111"
        : "22222222-2222-4222-a222-222222222222";
      return route.fulfill({
        json: {
          step: "signed-in",
          remainingMs: 3600000,
          loginNonce: nonce,
          challengeId: nonce,
          user: { id: owner, is_anonymous: false, email },
        },
      });
    }
    if (b.step === "sign-out") {
      owner = null;
      return route.fulfill({ json: { step: "signed-out" } });
    }
    if (b.step === "workspace") {
      if (b.payload.operation === "project-save") cloudWrites++;
      return route.fulfill({
        json: {
          step: "workspace",
          data: {
            ok: true,
            ...(b.payload.operation === "profile-read"
              ? { profile: null }
              : { projects: [] }),
          },
        },
      });
    }
    throw Error("Unexpected request");
  });
  await page.goto(host + "/#studio");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const save = page.getByRole("dialog", { name: "Save project", exact: true });
  await save
    .getByLabel("Project name", { exact: true })
    .fill("Consented guest original");
  await save
    .getByLabel("Choose a destination", { exact: true })
    .selectOption("browser");
  await save.getByRole("button", { name: "Save", exact: true }).click();
  await expect(save).not.toBeVisible();
  const account = page.locator("dialog.product-account");
  async function login(email: string, consent = false) {
    if (!(await account.isVisible()))
      await page.locator(".powerlab-account-launch").click();
    await account.getByLabel("Email", { exact: true }).fill(email);
    await account
      .getByLabel("Password", { exact: true })
      .fill("Synthetic fixture password123");
    if (consent)
      await account
        .getByLabel("Keep this guest project for explicit import after sign-in")
        .check();
    await account.getByRole("button", { name: "Sign in", exact: true }).click();
    await account.getByLabel("Email code", { exact: true }).fill("123456");
    await account
      .getByRole("button", { name: "Verify email code", exact: true })
      .click();
    await expect(account).not.toBeVisible();
  }
  await login("a@synthetic.invalid", true);
  await expect(page.locator(".project-switch")).not.toContainText(
    "Consented guest original",
  );
  await page.locator(".powerlab-account-launch").click();
  await expect(
    account.getByRole("button", {
      name: "Import guest project as a browser copy",
      exact: true,
    }),
  ).toBeVisible();
  await account.getByRole("button", { name: "Sign out", exact: true }).click();
  await login("b@synthetic.invalid");
  await page.locator(".powerlab-account-launch").click();
  await expect(account).not.toContainText("Consented guest original");
  await expect(
    account.getByRole("button", {
      name: "Import guest project as a browser copy",
      exact: true,
    }),
  ).toHaveCount(0);
  await account.getByRole("button", { name: "Sign out", exact: true }).click();
  await login("a@synthetic.invalid");
  await page.locator(".powerlab-account-launch").click();
  await account
    .getByRole("button", {
      name: "Import guest project as a browser copy",
      exact: true,
    })
    .click();
  await expect(account).not.toBeVisible();
  await expect(page.locator(".project-switch")).toContainText(
    "Consented guest original",
  );
  expect(cloudWrites).toBe(0);
});

test("synthetic guest transport: account controls follow all four native locales", async ({
  page,
  baseURL,
}) => {
  test.setTimeout(120000);
  await page.route(host + "/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/account")
      return route.fulfill({ json: { step: "guest", remainingMs: 240000 } });
    const response = await route.fetch({
      url: new URL(url.pathname + url.search, baseURL).href,
    });
    return route.fulfill({ response });
  });
  await page.goto(host + "/#studio");
  for (const [locale, emailLabel, sendLabel, closeLabel] of [
    ["en", "Email", "Sign in", "Close"],
    ["de", "E-Mail", "Anmelden", "Schließen"],
    ["yo", "Ímeèlì", "Wọlé", "Pa dé"],
    ["pcm", "Email", "Sign in", "Close"],
  ]) {
    await page.getByLabel(/Language|Sprache|Èdè/).selectOption(locale);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await page.locator(".powerlab-account-launch").click();
    const account = page.locator("dialog.product-account");
    await expect(account).toHaveAttribute("lang", locale);
    await expect(account.getByLabel(emailLabel, { exact: true })).toBeVisible();
    await expect(
      account.getByRole("button", { name: sendLabel, exact: true }),
    ).toBeVisible();
    await account
      .getByRole("button", { name: closeLabel, exact: true })
      .click();
  }
});
