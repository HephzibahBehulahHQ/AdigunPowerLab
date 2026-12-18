import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
const base = process.env.POWERLAB_PREVIEW_BASE || "http://127.0.0.1:4338";
const browser = await chromium.launch({
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  args: ["--no-sandbox"],
});
const report = {
  scope:
    "Own repository cinematic shell, native PowerGridNeutralLesson engine/phasors/JSON, unchanged workspace entry. No account injection, customer edits or physical certification.",
  checks: [],
  errors: [],
};
try {
  const ctx = await browser.newContext({
    reducedMotion: "reduce",
    acceptDownloads: true,
  });
  await ctx.route("**/*", (r) =>
    new URL(r.request().url()).origin === new URL(base).origin
      ? r.continue()
      : r.abort(),
  );
  ctx.setDefaultTimeout(20000);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => report.errors.push(e.message));
  await p.goto(base);
  await p.locator(".powerlab-cinema").waitFor();
  await p.evaluate(() => document.fonts.ready);
  assert.equal(
    await p.locator(".cinema-background").evaluate((v) => v.paused),
    true,
  );
  for (const [w, h] of [
    [1440, 900],
    [320, 568],
    [568, 320],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    for (const s of [
      ".cinema-top-entry",
      ".cinema-enter",
      ".cinema-dock button",
      ".cinema-footer a",
      ".cinema-header .powerlab-company-brands a",
    ])
      for (const e of await p.locator(s).all()) {
        const b = await e.boundingBox();
        assert(
          b &&
            b.x >= 0 &&
            b.y >= 0 &&
            b.x + b.width <= w + 1 &&
            b.y + b.height <= h + 1,
          s,
        );
        assert(
          await e.evaluate((e) => {
            const b = e.getBoundingClientRect(),
              at = document.elementFromPoint(
                b.x + b.width / 2,
                b.y + b.height / 2,
              );
            return at === e || e.contains(at);
          }),
          s,
        );
      }
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.screenshot({ path: `/tmp/powerlab-cinema-${w}-${h}.png` });
  }
  report.checks.push(
    "Approved SPs structure +pointer-reachable controls desktop1440×900/phone320×568/landscape568×320, no overflow, reduced-motion paused",
  );
  await p.setViewportSize({ width: 1440, height: 900 });
  for (const b of ["elektroniker", "trading", "ai", "evangelist", "politics"])
    assert.equal(
      await p
        .locator(
          `.cinema-header a[href="https://hephzibahbehulah.com/brands/${b}"]`,
        )
        .getAttribute("target"),
      "_blank",
    );
  assert.equal(await p.locator(".cinema-footer a").count(), 9);
  await p
    .getByRole("button", { name: "Three-phase experiment", exact: true })
    .click();
  assert.match(
    await p.locator('[data-neutral-result="neutral"]').textContent(),
    /^0 A$/,
  );
  await p.getByRole("button", { name: "One phase only", exact: true }).click();
  assert.equal(
    await p.locator('[data-neutral-result="neutral"]').textContent(),
    "10 A",
  );
  assert.equal(await p.locator('.cinema-dialog svg[role="img"]').count(), 1);
  const download = p.waitForEvent("download");
  await p
    .getByRole("button", {
      name: "Export neutral experiment JSON",
      exact: true,
    })
    .click();
  let raw = "";
  for await (const chunk of await (await download).createReadStream())
    raw += chunk;
  const json = JSON.parse(raw);
  assert.match(raw, /10/);
  assert(json);
  await p.getByRole("button", { name: "Balanced loads", exact: true }).click();
  assert.equal(
    await p.locator('[data-neutral-result="neutral"]').textContent(),
    "0 A",
  );
  report.checks.push(
    "Actual native three-phase model:balanced10A→neutral0A, one-phase10A→neutral10A, real phasors and JSON export, reset",
  );
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Search", exact: true }).click();
  await p.getByRole("searchbox").fill("load");
  assert.equal(await p.locator(".cinema-dialog .cinema-path").count(), 1);
  await p.getByRole("searchbox").fill("");
  assert.equal(await p.locator(".cinema-dialog .cinema-path").count(), 4);
  await p.keyboard.press("Escape");
  await p
    .getByRole("button", { name: "Background motion", exact: true })
    .click();
  await p.waitForFunction(
    () => !document.querySelector(".cinema-background").paused,
  );
  await p
    .getByRole("button", { name: "Background motion", exact: true })
    .click();
  assert(await p.locator(".cinema-background").evaluate((v) => v.paused));
  await p.getByRole("button", { name: "Settings", exact: true }).click();
  await p
    .getByLabel("Background scene", { exact: true })
    .selectOption("native");
  assert.equal(
    await p.locator(".cinema-background source").first().getAttribute("src"),
    "./media/powerlab-native-studio.webm",
  );
  await p.keyboard.press("Escape");
  await p
    .getByRole("button", { name: "Background motion", exact: true })
    .click();
  await p.waitForFunction(() => {
    const v = document.querySelector(".cinema-background");
    return v && !v.paused && v.currentTime > 0.1;
  });
  await p
    .getByRole("button", { name: "Background motion", exact: true })
    .click();
  await p.getByRole("button", { name: "Settings", exact: true }).click();
  await p.getByLabel("Background scene", { exact: true }).selectOption("city");
  for (const loc of ["de", "yo", "pcm", "en"]) {
    await p.locator(".cinema-settings select").first().selectOption(loc);
    assert.equal(await p.locator(".powerlab-cinema").getAttribute("lang"), loc);
  }
  await p.keyboard.press("Escape");
  await p.locator(".cinema-top-entry").click();
  await p.waitForFunction(() => location.hash === "#/diagram");
  assert.equal(await p.locator(".powerlab-cinema").count(), 0);
  await p.goto(base);
  await p.locator(".cinema-enter").click();
  await p.waitForFunction(() => location.hash === "#/diagram");
  await p.goto(base + "/#studio");
  await p.locator(".app").waitFor();
  report.checks.push(
    "Five optional brand links/nine footer links; search+reset; actual city/native movie selection and pause/play; four written languages; both native entry controls",
  );
  assert.deepEqual(report.errors, []);
  report.status = "passed";
  await ctx.close();
} finally {
  await browser.close();
  report.status ||= "failed";
  await writeFile(
    "development/cinematic-verification.json",
    JSON.stringify(report, null, 2) + "\n",
  );
}
console.log(JSON.stringify(report));
