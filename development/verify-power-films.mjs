import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
const base = process.env.POWERLAB_PREVIEW_BASE || "http://127.0.0.1:4338";
const worker = await readFile("dist/sw.js", "utf8");
const precache = JSON.parse(worker.match(/const FILES=(\[[^;]+\]);/)[1]);
for (const name of [
  "power-generation-niagara",
  "power-transmission-substation",
]) {
  for (const ext of ["webm", "mp4"])
    assert(
      !precache.includes(`assets/cinema/${name}.${ext}`),
      "Optional movies must not prefetch both formats",
    );
  assert(
    precache.includes(`assets/cinema/${name}.jpg`),
    "Local poster is available offline",
  );
}
const browser = await chromium.launch({
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  args: ["--no-sandbox"],
});
const report = {
  checkedAt: new Date().toISOString(),
  scope:
    "PowerLab optional real generation/transmission footage; approved default/native model/auth preserved, no hardware or telemetry claim",
  checks: [],
  errors: [],
};
try {
  for (const [width, height] of [
    [1440, 900],
    [320, 568],
    [568, 320],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width, height },
      reducedMotion: "no-preference",
      serviceWorkers: "block",
    });
    const outside = [],
      newRequests = [];
    await ctx.route("**/*", (r) => {
      if (new URL(r.request().url()).origin !== new URL(base).origin) {
        outside.push(new URL(r.request().url()).origin);
        return r.abort();
      }
      return r.continue();
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => report.errors.push(e.message));
    p.on("request", (r) => {
      if (
        /power-(?:generation-niagara|transmission-substation)\.(?:webm|mp4)/.test(
          r.url(),
        )
      )
        newRequests.push(r.url());
    });
    await p.goto(base, { waitUntil: "domcontentloaded" });
    await p.locator(".powerlab-cinema").waitFor();
    await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(
      () => document.querySelector(".cinema-background").readyState >= 2,
    );
    assert.equal(
      await p.locator(".cinema-background").getAttribute("data-scene"),
      "hydro-generation",
    );
    assert.equal(
      await p.locator(".cinema-background source").first().getAttribute("src"),
      "./assets/cinema/power-generation-niagara.webm",
    );
    await p.screenshot({
      path: `/tmp/powerlab-preserved-default-${width}-${height}.png`,
    });
    assert.ok(
      newRequests.length > 0,
      "Fresh visits load the power-generation movie",
    );
    assert.ok(
      newRequests.every((url) => url.includes("power-generation-niagara")),
      "Unselected transmission movie is not requested",
    );
    for (const locale of ["en", "de", "yo", "pcm"]) {
      await p.locator(".cinema-dock button").nth(5).click();
      await p.locator(".cinema-settings select").first().selectOption(locale);
      const select = p.locator(".cinema-settings select").nth(1);
      assert.deepEqual(
        await select
          .locator("option")
          .evaluateAll((os) => os.map((o) => o.value)),
        ["city", "native", "hydro-generation", "substation-transmission"],
      );
      for (const [id, file] of [
        ["hydro-generation", "power-generation-niagara"],
        ["substation-transmission", "power-transmission-substation"],
      ]) {
        await select.selectOption(id);
        await p.locator(".cinema-dialog-top button").click();
        await p.waitForFunction(() => {
          const v = document.querySelector(".cinema-background");
          return (
            v &&
            !v.paused &&
            v.readyState >= 2 &&
            v.videoWidth === 1920 &&
            v.videoHeight === 1080
          );
        });
        const time = await p
          .locator(".cinema-background")
          .evaluate((v) => v.currentTime);
        await p.waitForFunction(
          (t) =>
            document.querySelector(".cinema-background").currentTime > t + 0.1,
          time,
        );
        assert.equal(
          await p
            .locator(".cinema-background source")
            .first()
            .getAttribute("src"),
          `./assets/cinema/${file}.webm`,
        );
        assert.equal(
          await p
            .locator(".cinema-background source")
            .nth(1)
            .getAttribute("src"),
          `./assets/cinema/${file}.mp4`,
        );
        await p.locator(".cinema-dock button").nth(3).click();
        assert.equal(
          await p.locator(".cinema-background").evaluate((v) => v.paused),
          true,
        );
        await p.locator(".cinema-dock button").nth(3).click();
        await p.waitForFunction(
          () => !document.querySelector(".cinema-background").paused,
        );
        for (const e of await p
          .locator(
            ".cinema-top-entry,.cinema-enter,.cinema-dock button,.cinema-footer a,.cinema-header .powerlab-company-brands a",
          )
          .all())
          assert(
            await e.evaluate((e) => {
              const b = e.getBoundingClientRect();
              return (
                b.x >= 0 &&
                b.y >= 0 &&
                b.right <= innerWidth + 1 &&
                b.bottom <= innerHeight + 1 &&
                e.contains(
                  document.elementFromPoint(
                    b.x + b.width / 2,
                    b.y + b.height / 2,
                  ),
                )
              );
            }),
            "Existing controls remain visible and reachable",
          );
        if (locale === "en")
          await p.screenshot({
            path: `/tmp/powerlab-${id}-${width}-${height}.png`,
          });
        report.checks.push({
          width,
          height,
          locale,
          id,
          actual1920x1080Playback: true,
          framesAdvance: true,
          pauseResume: true,
          originalControls: true,
        });
        await p.locator(".cinema-dock button").nth(5).click();
      }
      await p.locator(".cinema-dialog-top button").click();
      await p.locator(".cinema-dock button").nth(6).click();
      assert.equal(
        await p
          .locator('.cinema-dialog a[href="https://www.pexels.com/license/"]')
          .count(),
        2,
      );
      assert(await p.locator('.cinema-dialog a[href*="6419222"]').isVisible());
      assert(await p.locator('.cinema-dialog a[href*="10416553"]').isVisible());
      await p.keyboard.press("Escape");
    }
    await p.locator(".cinema-dock button").nth(5).click();
    await p.locator(".cinema-settings select").first().selectOption("en");
    await p.locator(".cinema-settings select").nth(1).selectOption("native");
    await p.locator(".cinema-dialog-top button").click();
    assert.equal(
      await p.locator(".cinema-background source").first().getAttribute("src"),
      "./media/powerlab-native-studio.webm",
    );
    await p.locator(".cinema-dock button").nth(5).click();
    await p.locator(".cinema-settings select").nth(1).selectOption("city");
    await p.reload();
    await p.locator(".powerlab-cinema").waitFor();
    assert.equal(
      await p.locator(".cinema-background").getAttribute("data-scene"),
      "city",
      "Explicit city selection survives reload",
    );
    assert.deepEqual(outside, []);
    await ctx.close();
    console.log(`PASS power film choices ${width}x${height}`);
  }
  assert.deepEqual(report.errors, []);
  report.status = "passed";
} finally {
  await browser.close();
  report.status ||= "failed";
  await writeFile(
    "development/power-films-verification.json",
    JSON.stringify(report, null, 2) + "\n",
  );
}
console.log(
  JSON.stringify({ status: report.status, checks: report.checks.length }),
);
