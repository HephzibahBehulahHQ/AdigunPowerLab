import { readFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

const origin = "https://adigunpowerlab.hephzibahbehulah.com";
const expected = process.env.VALIDATED_SHA;
if (!/^[0-9a-f]{40}$/.test(expected ?? "")) {
  throw new Error("A full validated commit SHA is required.");
}

const index = await readFile("dist/index.html");
const entry = index
  .toString()
  .match(/<script type="module"[^>]*src="([^"]+)"/)?.[1];
if (!entry?.startsWith("./assets/")) {
  throw new Error("The verified index must point to a local entry bundle.");
}
const bundle = await readFile(
  new URL(entry, new URL("../dist/", import.meta.url)),
);

async function get(path, options) {
  const url = new URL(path, origin);
  url.searchParams.set("release", expected);
  const response = await fetch(url, {
    signal: AbortSignal.timeout(6000),
    redirect: "error",
    ...options,
  });
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  return response;
}

for (let attempt = 1; attempt <= 8; attempt++) {
  try {
    const { commit } = await (await get("/release.json")).json();
    if (commit !== expected)
      throw new Error(`Production reports ${commit}; expected ${expected}.`);
    for (const [path, local] of [
      ["/", index],
      [entry, bundle],
    ]) {
      const live = Buffer.from(await (await get(path)).arrayBuffer());
      if (!live.equals(local))
        throw new Error(`Production bytes differ for ${path}.`);
    }
    const account = await (
      await get("/api/account", {
        method: "POST",
        headers: { Origin: origin, "Content-Type": "application/json" },
        body: JSON.stringify({ step: "guest" }),
      })
    ).json();
    if (account.step !== "guest")
      throw new Error(
        "The production account service returned an unexpected response.",
      );
    console.log(
      `Verified Cloudflare release ${commit}, entry bundle and account status.`,
    );
    break;
  } catch (error) {
    if (attempt === 8) throw error;
    await wait(5000);
  }
}
