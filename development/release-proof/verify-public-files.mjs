import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const exec = promisify(execFile),
  origin = "https://adigunpowerlab.hephzibahbehulah.com",
  expected = process.argv[2];
assert.match(expected, /^[a-f0-9]{40}$/);
const baseline = JSON.parse(
  await fs.readFile(
    new URL("./reviewed-build-files.json", import.meta.url),
    "utf8",
  ),
);
async function get(path) {
  const { stdout } = await exec(
    "curl",
    ["-fLsS", "--compressed", "--max-time", "60", origin + path],
    { encoding: "buffer", maxBuffer: 24 * 1024 * 1024 },
  );
  return stdout;
}
const marker = JSON.parse((await get("/release.json")).toString());
assert.equal(marker.commit, expected);
const checked = [];
for (let i = 0; i < baseline.files.length; i += 4)
  for (const r of await Promise.all(
    baseline.files.slice(i, i + 4).map(async (item) => {
      const raw = await get("/" + item.path);
      let bytes = raw;
      if (item.path === "sw.js") {
        const next = raw
          .toString()
          .replace(
            /const CACHE=PREFIX\+"[0-9]+";/,
            'const CACHE=PREFIX+"<BUILD_TIMESTAMP>";',
          );
        assert.notEqual(
          next,
          raw.toString(),
          "Expected service worker cache timestamp",
        );
        bytes = Buffer.from(next);
      }
      const sha = createHash("sha256").update(bytes).digest("hex");
      assert.equal(sha, item.sha256, "Reviewed public bytes: " + item.path);
      return {
        path: item.path,
        sha256: sha,
        bytes: raw.length,
        normalization: item.normalization,
      };
    }),
  ))
    checked.push(r);
const receipt = {
  checkedAt: new Date().toISOString(),
  origin,
  mergeCommit: expected,
  sourceCommit: baseline.sourceCommit,
  privatePackage: baseline.privatePackage,
  transport:
    "Actual public HTTPS via curl normal CA validation; no fixtures or account/session injection",
  releaseMarker: marker,
  allReviewedFilesMatch: true,
  normalization:
    "Only known generated service-worker cache timestamp; all other bytes exact",
  files: checked,
};
await fs.writeFile(
  new URL("./public-files-verification.json", import.meta.url),
  JSON.stringify(receipt, null, 2) + "\n",
);
console.log(
  `PASS public PowerLab ${expected}, ${checked.length} reviewed files`,
);
