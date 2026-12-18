import { test, expect } from "@playwright/test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);
test("optional real generation/transmission films preserve approved default and native frame", async ({
  baseURL,
}) => {
  test.setTimeout(180000);
  const { stdout } = await run(
    process.execPath,
    ["development/verify-power-films.mjs"],
    {
      env: { ...process.env, POWERLAB_PREVIEW_BASE: baseURL },
      timeout: 170000,
    },
  );
  expect(JSON.parse(stdout.trim().split("\n").at(-1)!).status).toBe("passed");
});
