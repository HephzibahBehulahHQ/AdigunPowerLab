import { createProject, validateProjectImport } from "../src/domain/project";
import { afterEach, describe, it, expect, vi } from "vitest";
import worker from "../cloudflare/account.mjs";
const origin = "https://powerlab.example.test",
  email = "owner@example.test",
  subject = "11111111-1111-4111-a111-111111111111";
const env = {
  SUPABASE_URL: "https://provider.example.test",
  SUPABASE_PUBLISHABLE_KEY: "synthetic-public-key",
  ACCOUNT_SECRET: "synthetic-product-secret",
  ACCOUNT_RPC_PROOF: "synthetic-worker-proof",
  ACCOUNT_LIMITER: { limit: async () => ({ success: true }) },
};
async function post(
  body: object,
  cookie = "",
  dependencies?: {
    validateProjectImport: typeof validateProjectImport;
    privateWorkspaceEnabled?: boolean;
  },
) {
  return worker.fetch(
    new Request(origin + "/api/account", {
      method: "POST",
      headers: {
        Origin: origin,
        Cookie: cookie,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }),
    env,
    dependencies,
  );
}
const cookies = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .filter((value) => !value.endsWith("="))
    .join("; ");
function provider(
  options: {
    accessToken?: string;
    workspace?: (body: Record<string, unknown>) => unknown;
  } = {},
) {
  let valid = true,
    calls = 0,
    verifies = 0;
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    calls++;
    const url = new URL(String(input)),
      body = JSON.parse(String(init?.body ?? "{}"));
    if (url.pathname === "/auth/v1/otp") return Response.json({});
    if (url.pathname === "/auth/v1/verify") {
      verifies++;
      return Response.json({
        access_token: options.accessToken || "synthetic-access",
        refresh_token: "synthetic-refresh",
        user: {
          id: subject,
          email,
          email_confirmed_at: "2026-12-20",
          is_anonymous: false,
        },
      });
    }
    if (url.pathname.endsWith("_has_verified_product_session"))
      return Response.json(valid);
    if (url.pathname.endsWith("_revoke_product_session")) {
      valid = false;
      return Response.json(true);
    }
    if (url.pathname.endsWith("_workspace"))
      return Response.json(
        options.workspace?.(body) || { ok: true, projects: [] },
      );
    expect(body.worker_proof).toBe(env.ACCOUNT_RPC_PROOF);
    return Response.json(true);
  });
  return {
    revoke: () => {
      valid = false;
    },
    counts: () => ({ calls, verifies }),
  };
}
async function signIn() {
  const begin = await post({
    step: "begin",
    mode: "sign-in",
    email,
    password: "synthetic-fixture-password",
  });
  expect(begin.status).toBe(200);
  const packet = await begin.clone().json();
  const verified = await post(
    { step: "verify", challengeId: packet.challengeId, code: "123456" },
    cookies(begin),
  );
  expect(verified.status).toBe(200);
  return verified;
}
afterEach(() => vi.restoreAllMocks());
describe("actual Worker protocol with synthetic provider transport (no emails)", () => {
  it("returns the verified stable subject after a nonce-bound fresh sign-in and restores only native membership", async () => {
    const p = provider(),
      verified = await signIn();
    const packet = await verified.clone().json();
    expect(packet.user).toEqual({ id: subject, email, is_anonymous: false });
    expect(packet.remainingMs).toBe(8 * 60 * 60 * 1000);
    expect(JSON.stringify(packet)).not.toContain("synthetic-access");
    const restored = await post({ step: "session" }, cookies(verified));
    expect((await restored.json()).user.id).toBe(subject);
    expect(p.counts().verifies).toBe(1);
  });
  it("revokes only its product session on logout and denies replay of the previous sealed cookie", async () => {
    provider();
    const verified = await signIn();
    expect(
      (await (await post({ step: "sign-out" }, cookies(verified))).json()).step,
    ).toBe("signed-out");
    expect(
      (await (await post({ step: "session" }, cookies(verified))).json()).step,
    ).toBe("signed-out");
  });
  it("rejects a swapped browser challenge before contacting OTP verification", async () => {
    const p = provider();
    const a = await post({
        step: "begin",
        mode: "register",
        email,
        password: "synthetic-fixture-password",
      }),
      b = await post({
        step: "begin",
        mode: "register",
        email,
        password: "synthetic-fixture-password",
      });
    const first = await a.json();
    expect(
      (
        await post(
          { step: "verify", challengeId: first.challengeId, code: "123456" },
          cookies(b),
        )
      ).status,
    ).toBe(400);
    expect(p.counts().verifies).toBe(0);
  });
  it("requires fresh verification for legacy timestamp-only or malformed session cookies", async () => {
    const p = provider();
    const response = await post(
      { step: "session" },
      "__Host-adigunpowerlab-session=legacy-unassigned",
    );
    expect((await response.json()).step).toBe("signed-out");
    expect(p.counts().calls).toBe(0);
  });
  it("honours local logout denial without querying the provider", async () => {
    const p = provider();
    const verified = await signIn(),
      before = p.counts().calls;
    const response = await post(
      { step: "session" },
      cookies(verified) + "; __Host-adigunpowerlab-local-logout=1",
    );
    expect((await response.json()).step).toBe("signed-out");
    expect(p.counts().calls).toBe(before);
  });
  it("rejects a revoked verified session even when its sealed browser cookie remains unexpired", async () => {
    const p = provider(),
      verified = await signIn();
    p.revoke();
    expect(
      (await (await post({ step: "session" }, cookies(verified))).json()).step,
    ).toBe("signed-out");
  });
});

// Header bounds complement actual pixel decoding/re-encoding in the native uploader.
describe("private raster storage boundary", () => {
  it("rejects markup, oversized and header-only raster input", async () => {
    const { validRaster } = await import("../cloudflare/account.mjs");
    expect(validRaster(null)).toBe(true);
    expect(validRaster("data:image/svg+xml;base64," + btoa("<svg/>"))).toBe(
      false,
    );
    expect(validRaster("data:text/html;base64," + btoa("<img>"))).toBe(false);
    expect(
      validRaster("data:image/png;base64," + btoa("\x89PNG\r\n\x1a\n")),
    ).toBe(false);
    expect(validRaster("data:image/png;base64," + "A".repeat(350001))).toBe(
      false,
    );
  });
});

describe("actual native cloud boundary with synthetic provider transport", () => {
  it("requires exact current login nonce and UID, validates native format and derives SQL subject/session from provider token", async () => {
    const sessionId = "22222222-2222-4222-a222-222222222222";
    const jwt =
      "synthetic." +
      btoa(
        JSON.stringify({
          sub: subject,
          session_id: sessionId,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      ).replace(/=/g, "") +
      ".synthetic";
    let writes = 0;
    provider({
      accessToken: jwt,
      workspace: (body) => {
        writes++;
        expect(body.expected_owner).toBe(subject);
        expect(body.expected_session).toBe(sessionId);
        expect(body.operation).toBe("project-save");
        const payload = body.payload as {
          document: { id: string };
          id: string;
        };
        expect(payload.document.id).toBe(payload.id);
        return { ok: true, project: { ...payload, revision: 1 } };
      },
    });
    const verified = await signIn(),
      packet = await verified.clone().json(),
      cookie = cookies(verified);
    const doc = createProject("Actual native project");
    const body = {
      step: "workspace",
      expectedUserId: subject,
      expectedLoginNonce: packet.loginNonce,
      payload: {
        operation: "project-save",
        id: doc.id,
        document: doc,
        expectedRevision: null,
      },
    };
    expect(
      (
        await post({ ...body, expectedUserId: "another-owner" }, cookie, {
          validateProjectImport,
          privateWorkspaceEnabled: true,
        })
      ).status,
    ).toBe(409);
    expect(
      (
        await post({ ...body, expectedLoginNonce: "stale-login" }, cookie, {
          validateProjectImport,
          privateWorkspaceEnabled: true,
        })
      ).status,
    ).toBe(409);
    expect(
      (
        await post(
          {
            ...body,
            payload: {
              ...body.payload,
              document: { schemaVersion: 1, id: doc.id },
            },
          },
          cookie,
          { validateProjectImport, privateWorkspaceEnabled: true },
        )
      ).status,
    ).toBe(400);
    expect(writes).toBe(0);
    const saved = await post(body, cookie, {
      validateProjectImport,
      privateWorkspaceEnabled: true,
    });
    expect(saved.status).toBe(200);
    expect((await saved.json()).data.project.document.name).toBe(doc.name);
    expect(writes).toBe(1);
  });
});

describe("production private workspace activation boundary", () => {
  it("rejects workspace operations by default before any provider request", async () => {
    const fetcher = vi.spyOn(globalThis, "fetch").mockImplementation(() => {
      throw Error("No provider request allowed");
    });
    const response = await post({
      step: "workspace",
      payload: { operation: "project-list" },
    });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: "private-workspace-pending",
    });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
