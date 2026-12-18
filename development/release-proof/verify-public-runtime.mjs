import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";
spawnSync("stty", ["-echo"], { stdio: "inherit" });
console.log("Ready for hidden owner/site or public verification JSON");
const rl = createInterface({ input: process.stdin });
const owner = JSON.parse(await new Promise((r) => rl.once("line", r)));
rl.close();
spawnSync("stty", ["echo"], { stdio: "inherit" });
const base = owner.url.replace(/\/$/, "") + "/",
  origin = new URL(base).origin;
if (
  ![
    "https://adigunpowerlab.hephzibahbehulah.com",
    "https://adigunpowerlab-cinematic-preview-20261217.balancedgnat256.chatgpt.site",
  ].includes(origin)
)
  throw Error("Unexpected PowerLab origin");
if (owner.mode === "public" && owner.token)
  throw Error("Public proof must not use owner Site authorization");
async function remote(request) {
  const marker = "\n_HB_POWER_META_";
  let cfg = "";
  if (owner.token)
    cfg +=
      "header = " +
      JSON.stringify("OAI-Sites-Authorization: Bearer " + owner.token) +
      "\n";
  for (const [name, value] of Object.entries(request.headers()))
    if (
      [
        "content-type",
        "origin",
        "referer",
        "cookie",
        "accept",
        "accept-language",
        "range",
        "user-agent",
      ].includes(name)
    )
      cfg += "header = " + JSON.stringify(name + ": " + value) + "\n";
  if (request.method() !== "GET")
    cfg += "request = " + JSON.stringify(request.method()) + "\n";
  if (request.postData())
    cfg += "data = " + JSON.stringify(request.postData()) + "\n";
  return await new Promise((resolve, reject) => {
    const child = spawn("curl", [
      "--config",
      "-",
      "--silent",
      "--show-error",
      "--compressed",
      "--dump-header",
      "-",
      "--max-time",
      "60",
      "--write-out",
      marker + "%{http_code}\t%{content_type}",
      request.url(),
    ]);
    const chunks = [];
    let err = "";
    child.stdout.on("data", (c) => chunks.push(c));
    child.stderr.on("data", (c) => (err += c));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code) return reject(new Error("Normal-CA HTTPS failed: " + err));
      const data = Buffer.concat(chunks),
        i = data.lastIndexOf(Buffer.from(marker));
      if (i < 0) return reject(new Error("Missing HTTPS metadata"));
      const [status, contentType] = data
        .subarray(i + marker.length)
        .toString()
        .split("\t");
      let body = data.subarray(0, i),
        headers = {};
      while (body.subarray(0, 5).toString() === "HTTP/") {
        const end = body.indexOf(Buffer.from("\r\n\r\n"));
        if (end < 0) break;
        const lines = body.subarray(0, end).toString().split("\r\n").slice(1);
        headers = {};
        for (const line of lines) {
          const j = line.indexOf(":");
          if (j < 0) continue;
          const name = line.slice(0, j).toLowerCase(),
            value = line.slice(j + 1).trim();
          if (
            ![
              "content-encoding",
              "content-length",
              "transfer-encoding",
              "connection",
            ].includes(name)
          )
            headers[name] = headers[name]
              ? headers[name] + "\n" + value
              : value;
        }
        body = body.subarray(end + 4);
      }
      resolve({ status: Number(status), contentType, headers, body });
    });
    child.stdin.end(cfg);
  });
}
const report = {
  checkedAt: new Date().toISOString(),
  baseURL: base,
  ownerPlatformAuthorizationOnly: !!owner.token,
  transport:
    "Actual HTTPS responses via normal-CA curl; platform bearer confined to this ownSitehost when provided, no native account/session fixture",
  scope:
    "PowerLab frontend movies/native-neutral/phasors/JSON/entry and existing hostname-bound account behaviour; no real-owner or cross-user service certification",
  checks: [],
  errors: [],
};
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const [width, height] of [
    [1440, 900],
    [320, 568],
  ]) {
    const ctx = await browser.newContext({
        viewport: { width, height },
        serviceWorkers: "block",
      }),
      outside = [];
    await ctx.route("**/*", (r) => {
      if (new URL(r.request().url()).origin !== origin) {
        outside.push(new URL(r.request().url()).origin);
        return r.abort();
      }
      return remote(r.request()).then((result) => r.fulfill(result));
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => report.errors.push(e.message));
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
      await p.locator(".cinema-header .powerlab-company-brands a").count(),
      5,
    );
    assert.equal(await p.locator(".cinema-footer a").count(), 9);
    for (const slug of [
      "elektroniker",
      "trading",
      "ai",
      "evangelist",
      "politics",
    ])
      assert.equal(
        await p
          .locator(
            `.cinema-header a[href="https://hephzibahbehulah.com/brands/${slug}"]`,
          )
          .getAttribute("target"),
        "_blank",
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
              document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2),
            )
          );
        }),
        "All frame actions reachable",
      );
    await p.screenshot({
      path: `/tmp/powerlab-${owner.mode}-default-${width}-${height}.png`,
    });
    for (const [id, file] of [
      ["hydro-generation", "power-generation-niagara"],
      ["substation-transmission", "power-transmission-substation"],
    ]) {
      await p.locator(".cinema-dock button").nth(5).click();
      await p.locator(".cinema-settings select").nth(1).selectOption(id);
      await p.locator(".cinema-dialog-top button").click();
      await p.waitForFunction(() => {
        const v = document.querySelector(".cinema-background");
        return (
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
      await p.locator(".cinema-dock button").nth(3).click();
      assert.equal(
        await p.locator(".cinema-background").evaluate((v) => v.paused),
        true,
      );
      await p.locator(".cinema-dock button").nth(3).click();
      await p.waitForFunction(
        () => !document.querySelector(".cinema-background").paused,
      );
      await p.screenshot({
        path: `/tmp/powerlab-${owner.mode}-${id}-${width}-${height}.png`,
      });
    }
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
    await p.locator(".cinema-dock button").nth(5).click();
    await p.locator(".cinema-settings select").nth(1).selectOption("native");
    await p.locator(".cinema-dialog-top button").click();
    assert.equal(
      await p.locator(".cinema-background source").first().getAttribute("src"),
      "./media/powerlab-native-studio.webm",
    );
    await p.locator(".cinema-dock button").nth(5).click();
    await p.locator(".cinema-settings select").nth(1).selectOption("city");
    for (const lang of ["de", "yo", "pcm", "en"]) {
      await p.locator(".cinema-settings select").first().selectOption(lang);
      assert.equal(
        await p.locator(".powerlab-cinema").getAttribute("lang"),
        lang,
      );
    }
    await p.locator(".cinema-dialog-top button").click();
    await p.reload();
    await p.locator(".powerlab-cinema").waitFor();
    assert.equal(
      await p.locator(".cinema-background").getAttribute("data-scene"),
      "city",
    );
    await p.locator(".cinema-dock button").first().click();
    await p
      .getByRole("button", { name: "One phase only", exact: true })
      .click();
    assert.equal(
      await p.locator('[data-neutral-result="neutral"]').textContent(),
      "10 A",
    );
    assert.equal(await p.locator('.cinema-dialog svg[role="img"]').count(), 1);
    const ready = p.waitForEvent("download");
    await p
      .getByRole("button", {
        name: "Export neutral experiment JSON",
        exact: true,
      })
      .click();
    const stream = await (await ready).createReadStream(),
      parts = [];
    for await (const part of stream) parts.push(part);
    const data = JSON.parse(Buffer.concat(parts).toString());
    assert.equal(data.model, "three-phase-unity-pf-fundamental-neutral");
    assert.equal(data.results.neutralA, 10);
    assert.equal(data.harmonicsIncluded, false);
    await p
      .getByRole("button", { name: "Balanced loads", exact: true })
      .click();
    assert.equal(
      await p.locator('[data-neutral-result="neutral"]').textContent(),
      "0 A",
    );
    await p.screenshot({
      path: `/tmp/powerlab-${owner.mode}-native-${width}-${height}.png`,
    });
    await p.keyboard.press("Escape");
    await p.locator(".cinema-dock button").nth(2).click();
    await p.getByRole("searchbox").fill("load");
    assert.equal(await p.locator(".cinema-dialog .cinema-path").count(), 1);
    await p.getByRole("searchbox").fill("");
    assert.equal(await p.locator(".cinema-dialog .cinema-path").count(), 4);
    await p.keyboard.press("Escape");
    const accountButtonCount = await p.locator(".cinema-account").count();
    if (accountButtonCount) {
      await p.locator(".cinema-dock button").nth(5).click();
      await p.locator(".cinema-account").click();
      await p.locator("dialog.product-account").waitFor({ state: "visible" });
      assert(
        await p.locator("dialog.product-account input[type=email]").isVisible(),
      );
      await p.locator("dialog.product-account [data-close]").click();
      if (await p.locator(".cinema-dialog[open]").count())
        await p.locator(".cinema-dialog-top button").click();
    }
    assert.deepEqual(outside, []);
    await p.locator(".cinema-top-entry").click();
    await p.waitForFunction(() => location.hash === "#/diagram");
    await p.locator(".app").waitFor();
    assert.equal(await p.locator(".powerlab-cinema").count(), 0);
    const inert = await p.locator("#root").evaluate((e) => e.inert);
    await p.goto(base, { waitUntil: "domcontentloaded" });
    await p.locator(".powerlab-cinema").waitFor();
    await p.locator(".cinema-enter").click();
    await p.waitForFunction(() => location.hash === "#/diagram");
    await p.goto(base + "#studio", { waitUntil: "domcontentloaded" });
    await p.locator(".app").waitFor();
    report.checks.push({
      width,
      height,
      freshHydroDefault: true,
      explicitCityPreferencePreserved: true,
      actualHydroAndGrid1920Playback: true,
      framesAdvance: true,
      pauseResume: true,
      oldNativeScene: true,
      sourceCredits: true,
      fourLanguages: true,
      nativeNeutral0And10: true,
      realPhasorsAndJson: true,
      searchAndReset: true,
      bothEntriesAndAlias: true,
      accountControllerEnabledOnThisHostname: accountButtonCount > 0,
      observedWorkspaceInert: inert,
      nativeAccountSessionInjected: false,
    });
    await ctx.close();
    console.log(`PASS actual ${owner.mode} PowerLab ${width}x${height}`);
  }
  assert.deepEqual(report.errors, []);
  report.status = "passed";
} finally {
  await browser.close();
  report.status ||= "failed";
  await fs.writeFile(
    new URL(`./${owner.mode}-runtime-verification.json`, import.meta.url),
    JSON.stringify(report, null, 2) + "\n",
  );
}
