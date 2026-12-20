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
async function post(body: object, cookie = "") {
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
  );
}
const cookies = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .filter((value) => !value.endsWith("="))
    .join("; ");
function provider() {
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
        access_token: "synthetic-access",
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
