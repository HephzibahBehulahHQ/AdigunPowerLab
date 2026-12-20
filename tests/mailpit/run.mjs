import { isDeepStrictEqual } from "node:util";
import { registerHooks } from "node:module";
import worker from "../../cloudflare/account.mjs";
import { setup, check, ProductSession } from "./local-provider.mjs";
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (
      specifier.startsWith(".") &&
      context.parentURL?.endsWith(".ts") &&
      !/\.[a-z]+$/i.test(specifier)
    )
      return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { createProject, createLoad, validateProjectImport } =
  await import("../../src/domain/project.ts");
hooks.deregister();
const origin = "http://127.0.0.1:4574",
  prefixes = ["adigunpowerlab", "adigunpowerlab_preview"];
let local,
  phase = "setup";
async function main() {
  local = await setup(prefixes);
  for (const prefix of prefixes) {
    const buckets = new Map();
    const env = {
      SUPABASE_URL: local.url,
      SUPABASE_PUBLISHABLE_KEY: local.key,
      ACCOUNT_SECRET: local.secret(),
      ACCOUNT_RPC_PROOF: local.proofs.get(prefix),
      PRODUCT_ACCOUNT_PREFIX: prefix,
      ACCOUNT_LIMITER: {
        async limit({ key }) {
          const now = Date.now(),
            old = buckets.get(key),
            entry =
              old && now - old.started < 60000
                ? old
                : { started: now, count: 0 };
          entry.count++;
          buckets.set(key, entry);
          return { success: entry.count <= 120 };
        },
      },
    };
    const client = () =>
        new ProductSession(
          (request) =>
            worker.fetch(request, env, {
              validateProjectImport,
              privateWorkspaceEnabled: true,
            }),
          origin,
        ),
      a = client(),
      b = client(),
      emailA = local.address(prefix + "-a"),
      emailB = local.address(prefix + "-b"),
      passwordA = local.password(),
      passwordB = local.password();
    async function flow(session, mode, email, password, label) {
      phase = prefix + " " + label + " begin";
      await local.beforeEmail();
      const begin = await session.post({
        step: "begin",
        mode,
        email,
        password,
      });
      if (begin.status !== 200) {
        const known = [
          "wait-and-retry",
          "invalid-product-credentials",
          "email-code-unavailable",
          "account-unavailable",
          "invalid-email-or-password",
        ];
        check(
          false,
          phase +
            " HTTP " +
            begin.status +
            " " +
            (known.includes(begin.data.error)
              ? begin.data.error
              : "unknown-refusal"),
        );
      }
      check(
        begin.status === 200 &&
          begin.data.step === "verify" &&
          typeof begin.data.challengeId === "string",
        phase,
      );
      phase = prefix + " " + label + " actual email";
      const code = await local.code(email);
      phase = prefix + " " + label + " verify";
      const verified = await session.post({
        step: "verify",
        code,
        challengeId: begin.data.challengeId,
      });
      check(verified.status === 200, phase);
      return verified.data;
    }
    check(
      (await flow(a, "register", emailA, passwordA, "A registration")).step ===
        "registered",
      "registration must remain separate",
    );
    check(
      (await a.post({ step: "session" })).data.step !== "signed-in",
      "registration cannot grant native access",
    );
    const signedA = await flow(
      a,
      "sign-in",
      emailA,
      passwordA,
      "A fresh sign-in",
    );
    check(
      signedA.step === "signed-in" &&
        signedA.user?.id &&
        signedA.user.is_anonymous === false &&
        signedA.loginNonce,
      "actual verified owner required",
    );
    const before = local.counts.otp,
      restored = await a.post({ step: "session" });
    check(
      restored.data.user?.id === signedA.user.id && local.counts.otp === before,
      "session restore must not resend email",
    );
    const projectA = createProject("Local Auth A native load plan");
    projectA.loads.push(createLoad({ name: "Local Auth heater", rating: 2.3 }));
    check(
      validateProjectImport(projectA).valid,
      "actual native Project v1 required",
    );
    const workspace = (session, signed, payload) =>
      session.post({
        step: "workspace",
        expectedUserId: signed.user.id,
        expectedLoginNonce: signed.loginNonce,
        payload,
      });
    phase = prefix + " A native save";
    const saveA = await workspace(a, signedA, {
      operation: "project-save",
      id: projectA.id,
      document: projectA,
      expectedRevision: null,
    });
    check(
      saveA.status === 200 &&
        saveA.data.data?.project?.document?.name === projectA.name,
      "native private save refused",
    );
    const oldA = a.snapshot();
    await a.post({ step: "sign-out" });
    const stale = client();
    stale.cookies = oldA;
    const refused = await workspace(stale, signedA, {
      operation: "project-list",
    });
    check(
      (refused.status === 401 ||
        (refused.status === 200 && refused.data.step === "signed-out")) &&
        !refused.data.data,
      "logout must revoke captured private authority",
    );
    check(
      (await flow(b, "register", emailB, passwordB, "B registration")).step ===
        "registered",
      "B registration must remain separate",
    );
    const signedB = await flow(
      b,
      "sign-in",
      emailB,
      passwordB,
      "B fresh sign-in",
    );
    check(
      signedB.user.id !== signedA.user.id,
      "actual Auth owners must differ",
    );
    phase = prefix + " B isolation";
    const empty = await workspace(b, signedB, { operation: "project-list" });
    check(
      empty.status === 200 && empty.data.data.projects.length === 0,
      "B cannot list A work",
    );
    const absent = await workspace(b, signedB, {
      operation: "project-read",
      id: projectA.id,
    });
    check(absent.status === 404, "B cannot read A private project");
    const projectB = {
      ...structuredClone(projectA),
      name: "Local Auth B same native ID",
    };
    check(
      (
        await workspace(b, signedB, {
          operation: "project-save",
          id: projectB.id,
          document: projectB,
          expectedRevision: null,
        })
      ).status === 200,
      "B own same-ID save refused",
    );
    await b.post({ step: "sign-out" });
    const again = await flow(
      a,
      "sign-in",
      emailA,
      passwordA,
      "A restore sign-in",
    );
    phase = prefix + " A native reopen";
    const reopened = await workspace(a, again, {
      operation: "project-read",
      id: projectA.id,
    });
    check(
      reopened.status === 200 &&
        isDeepStrictEqual(
          reopened.data.data.project.document,
          JSON.parse(JSON.stringify(projectA)),
        ),
      "A native work changed across B",
    );
    const replacement = local.password();
    check(
      (await flow(a, "reset-password", emailA, replacement, "A recovery"))
        .step === "password-reset",
      "recovery must remain separate",
    );
    check(
      (
        await a.post({
          step: "begin",
          mode: "sign-in",
          email: emailA,
          password: passwordA,
        })
      ).status === 401,
      "old password must fail after recovery",
    );
    const recovered = await flow(
      a,
      "sign-in",
      emailA,
      replacement,
      "A recovered fresh sign-in",
    );
    check(
      recovered.user.id === signedA.user.id,
      "recovery must preserve owner",
    );
    check(
      (
        await workspace(a, recovered, {
          operation: "project-read",
          id: projectA.id,
        })
      ).data.data.project.document.name === projectA.name,
      "recovered account must reopen native work",
    );
    await a.post({ step: "sign-out" });
  }
  phase = "complete";
  console.log(
    JSON.stringify(
      local.report({
        product: "AdigunPowerLab",
        namespaces: prefixes,
        nativeFormat: "Project v1 .powerlab.json",
        registrationSeparate: true,
        freshCodeSignIn: true,
        recovery: true,
        logoutRevocation: true,
        ownerIsolation: true,
        privateFixtureOptIn: true,
        productionChanges: false,
      }),
    ),
  );
}
try {
  await main();
} catch (error) {
  console.error(
    JSON.stringify({
      passed: false,
      check: error.testCheck || "runtime-prerequisite",
      product: "AdigunPowerLab",
      phase,
      productionChanges: false,
    }),
  );
  process.exitCode = 1;
} finally {
  local?.close();
}
