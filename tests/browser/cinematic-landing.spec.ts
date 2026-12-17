import { test, expect } from "@playwright/test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);
test("standalone cinematic frame preserves native lesson, media and entry actions", async ({
  baseURL,
}) => {
  test.setTimeout(90000);
  const { stdout } = await run(
    process.execPath,
    ["development/verify-cinematic.mjs"],
    {
      env: { ...process.env, POWERLAB_PREVIEW_BASE: baseURL },
      timeout: 80000,
    },
  );
  expect(JSON.parse(stdout.trim()).status).toBe("passed");
});
