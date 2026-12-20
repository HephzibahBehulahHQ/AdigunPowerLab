import "./product-account.css";
import { selectVerifiedOwner, currentOwnerScope } from "./storage/ownerScope";

async function accountRequest(data, signal) {
  const response = await fetch("/api/account", {
    method: "POST",
    credentials: "same-origin",
    signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

const errors = {
  "invalid-product-credentials": "Check your PowerLab email and password.",
  "invalid-or-expired-email-code": "That code is incorrect or expired.",
  "email-code-request-required": "Request a new email code to continue.",
  "product-account-not-authorized":
    "Try signing in or resetting your PowerLab password.",
  "wait-and-retry": "Too many requests. Wait a minute and try again.",
};

let mountedAccount;
let verifiedIdentity = null;
export function currentAccountIdentity() {
  return verifiedIdentity;
}

export function mountProductAccount(accountButton) {
  if (!accountButton) return;
  if (mountedAccount) {
    mountedAccount.bindButton(accountButton);
    return;
  }
  const workspace = document.querySelector("#root");

  const dialog = document.createElement("dialog");
  dialog.className = "product-account";
  dialog.setAttribute("aria-labelledby", "product-account-title");
  dialog.innerHTML = `
    <h2 id="product-account-title">AdigunPowerLab account</h2>
    <p>Use your own PowerLab account, or try the tools for four minutes.</p>
    <form>
      <div data-credentials>
        <label>Action <select name="mode">
          <option value="sign-in">Sign in</option>
          <option value="register">Create account</option>
          <option value="reset-password">Reset password</option>
        </select></label>
        <label>Email <input name="email" type="email" autocomplete="email" required></label>
        <label data-password-label>Password <input name="password" type="password"
          autocomplete="current-password" minlength="12" maxlength="256" required></label>
      </div>
      <label data-code hidden>Email code <input name="code" inputmode="numeric"
        autocomplete="one-time-code" pattern="[0-9]{6,10}" disabled required></label>
      <button type="submit">Send email code</button>
      <button type="button" data-restart hidden>Start again</button>
    </form>
    <p role="status"></p>
    <div data-private-profile></div>
    <div class="product-account-actions">
      <button type="button" data-guest>Start four-minute trial</button>
      <button type="button" data-close hidden>Back to tools</button>
      <button type="button" data-signout hidden>Sign out</button>
    </div>`;
  const profileIcon = accountButton.querySelector("svg");
  if (profileIcon)
    dialog.querySelector("h2").prepend(profileIcon.cloneNode(true));
  document.body.append(dialog);

  const find = (selector) => dialog.querySelector(selector);
  const form = find("form");
  const { email, password, code, mode } = form.elements;
  const submit = find('[type="submit"]');
  const message = find('[role="status"]');
  const guest = find("[data-guest]");
  const close = find("[data-close]");
  const signout = find("[data-signout]");
  const restart = find("[data-restart]");
  let timer;
  let trialAvailable = true;
  let signedIn = false;
  let verifying = false;
  let launcher = null;
  let enteredStudio = false;
  let manualDialog = false;
  let requestRevision = 0;
  let challengeId = null;
  let controller = null;
  const peer =
    typeof BroadcastChannel === "function"
      ? new BroadcastChannel("adigunpowerlab-identity-v3")
      : null;
  const denyKey = "adigunpowerlab/logout-denied-v3";
  const denied = () => {
    try {
      return localStorage.getItem(denyKey) === "1";
    } catch {
      return true;
    }
  };
  const markDenied = (value) => {
    try {
      if (value) localStorage.setItem(denyKey, "1");
      else localStorage.removeItem(denyKey);
    } catch {
      /* Current document is still cleared. */
    }
  };
  function invalidate(clearOwner = false) {
    requestRevision++;
    controller?.abort();
    controller = null;
    challengeId = null;
    password.value = "";
    code.value = "";
    if (clearOwner) {
      verifiedIdentity = null;
      signedIn = false;
      verifiedIdentity = null;
      selectVerifiedOwner(null, true);
    }
  }
  function clearPrivateWorkspace() {
    invalidate(true);
    clearTimeout(timer);
    workspace.inert = inStudio();
    setVerification(false);
  }

  const inStudio = () => Boolean(document.querySelector(".app"));

  function setVerification(active) {
    verifying = active;
    find("[data-credentials]").hidden = active;
    find("[data-code]").hidden = !active;
    email.disabled = active;
    password.disabled = active;
    mode.disabled = active;
    code.disabled = !active;
    password.value = "";
    code.value = "";
    restart.hidden = !active;
    submit.textContent = active ? "Verify email code" : "Send email code";
    if (active) code.focus();
  }

  function showAccount(manual = true) {
    manualDialog = Boolean(manual);
    form.hidden = signedIn;
    signout.hidden = !signedIn;
    guest.hidden = !trialAvailable || !workspace.inert;
    close.hidden = workspace.inert;
    if (!dialog.open) dialog.showModal();
  }

  function updateAccess(result) {
    clearTimeout(timer);
    const incomingSignedIn = result.step === "signed-in";
    if (incomingSignedIn) {
      if (
        !result.user ||
        result.user.is_anonymous !== false ||
        typeof result.user.id !== "string" ||
        !result.user.id ||
        !Number.isInteger(result.remainingMs) ||
        result.remainingMs <= 0 ||
        result.remainingMs > 8 * 60 * 60_000
      )
        throw new Error("Unverified owner identity");
      if (typeof result.loginNonce !== "string" || !result.loginNonce)
        throw new Error("Unverified login continuity");
      verifiedIdentity = Object.freeze({
        id: result.user.id,
        nonce: result.loginNonce,
      });
      selectVerifiedOwner(result.user.id);
    } else {
      verifiedIdentity = null;
      if (currentOwnerScope().userId) selectVerifiedOwner(null, true);
    }
    signedIn = incomingSignedIn;
    if (typeof result.trialAvailable === "boolean")
      trialAvailable = result.trialAvailable;
    const remaining = Number(result.remainingMs) || 0;
    workspace.inert = inStudio() && !signedIn && remaining <= 0;
    if (workspace.inert) {
      showAccount(false);
      return;
    }
    if (dialog.open && (inStudio() || !manualDialog || signedIn))
      dialog.close();
    if (remaining > 0) {
      if (!signedIn) trialAvailable = false;
      timer = setTimeout(() => {
        message.textContent = signedIn
          ? "Your session ended. Sign in to continue."
          : "Your guest trial ended. Sign in to continue.";
        updateAccess({ step: "guest", remainingMs: 0 });
      }, remaining);
    }
  }

  async function run(button, operation) {
    invalidate();
    const revision = requestRevision;
    controller = new AbortController();
    const signal = controller.signal;
    const valid = () => revision === requestRevision && !signal.aborted;
    button.disabled = true;
    try {
      await operation({ signal, valid });
    } catch (error) {
      if (valid())
        message.textContent =
          errors[error.message] || "Account service unavailable. Try again.";
    } finally {
      if (valid()) button.disabled = false;
    }
  }

  workspace.inert = inStudio();
  mode.addEventListener("change", () => {
    invalidate();
    setVerification(false);
    password.autocomplete =
      mode.value === "sign-in" ? "current-password" : "new-password";
  });
  function bindButton(button) {
    launcher?.removeEventListener("click", showAccount);
    launcher = button;
    launcher.addEventListener("click", showAccount);
    syncRoute();
  }
  async function refreshAccess(startTrial, revalidate = false) {
    invalidate();
    const revision = requestRevision;
    controller = new AbortController();
    if (revalidate) {
      clearTimeout(timer);
      signedIn = false;
      verifiedIdentity = null;
      selectVerifiedOwner(null, true);
      workspace.inert = inStudio();
    }
    if (denied() && !startTrial) {
      updateAccess({ step: "guest", remainingMs: 0 });
      return;
    }
    try {
      const result = await accountRequest(
        revalidate
          ? { step: "session" }
          : startTrial
            ? { step: "guest", allowStart: true }
            : { step: "guest" },
        controller.signal,
      );
      if (revision !== requestRevision) return;
      if (denied() && result.step === "signed-in") {
        updateAccess({ step: "guest", remainingMs: 0 });
        return;
      }
      updateAccess(result);
    } catch {
      if (revision !== requestRevision) return;
      clearPrivateWorkspace();
      message.textContent = "Account service unavailable. Try again.";
      if (inStudio()) showAccount(false);
    }
  }

  function syncRoute() {
    if (!inStudio()) {
      enteredStudio = false;
      workspace.inert = false;
      if (dialog.open && !manualDialog) dialog.close();
      return;
    }
    if (enteredStudio) return;
    enteredStudio = true;
    workspace.inert = !signedIn;
    void refreshAccess(true);
  }
  mountedAccount = { bindButton };
  window.addEventListener("hashchange", syncRoute);
  bindButton(accountButton);
  close.addEventListener("click", () => {
    invalidate();
    setVerification(false);
    dialog.close();
  });
  dialog.addEventListener("cancel", (event) => {
    if (workspace.inert) event.preventDefault();
    else {
      invalidate();
      setVerification(false);
    }
  });
  restart.addEventListener("click", () => {
    invalidate();
    setVerification(false);
    message.textContent = "";
    email.focus();
  });
  guest.addEventListener("click", () =>
    run(guest, async ({ signal, valid }) => {
      const result = await accountRequest(
        { step: "guest", allowStart: true },
        signal,
      );
      if (!valid()) return;
      trialAvailable = false;
      if (result.step === "signed-in" && denied()) return;
      updateAccess(result);
    }),
  );
  signout.addEventListener("click", () => {
    markDenied(true);
    clearPrivateWorkspace();
    peer?.postMessage({ type: "identity-changed" });
    showAccount(false);
    void run(signout, async ({ signal, valid }) => {
      const result = await accountRequest({ step: "sign-out" }, signal);
      if (valid() && result.step !== "signed-out")
        throw new Error("Sign out failed");
    });
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const attemptChallenge = challengeId;
    const attemptCode = code.value;
    const credentials = {
      mode: mode.value,
      email: email.value,
      password: password.value,
    };
    const wasVerifying = verifying;
    void run(submit, async ({ signal, valid }) => {
      if (!wasVerifying) {
        const result = await accountRequest(
          { step: "begin", ...credentials },
          signal,
        );
        if (!valid()) return;
        if (typeof result.challengeId !== "string" || !result.challengeId)
          throw new Error("Missing email challenge");
        challengeId = result.challengeId;
        setVerification(true);
        message.textContent = "Enter the code sent to your email.";
        return;
      }
      if (!attemptChallenge) throw new Error("email-code-request-required");
      const result = await accountRequest(
        { step: "verify", code: attemptCode, challengeId: attemptChallenge },
        signal,
      );
      if (!valid()) return;
      setVerification(false);
      mode.value = "sign-in";
      password.autocomplete = "current-password";
      if (result.step === "signed-in") {
        updateAccess(result);
        markDenied(false);
        message.textContent = "";
        peer?.postMessage({ type: "identity-changed" });
      } else
        message.textContent =
          result.step === "registered"
            ? "Account created and verified. Sign in with your password and a fresh email code."
            : "Password updated. Sign in with your new password and a fresh email code.";
    });
  });
  peer?.addEventListener("message", () => {
    clearPrivateWorkspace();
    void refreshAccess(false, true);
  });
  window.addEventListener("pagehide", () => clearPrivateWorkspace());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) void refreshAccess(false, true);
  });
  window.addEventListener("focus", () => {
    if (signedIn) void refreshAccess(false, true);
  });
  window.addEventListener("storage", (event) => {
    if (event.key === denyKey && event.newValue === "1") {
      clearPrivateWorkspace();
      showAccount(false);
    }
  });
  if (!inStudio()) void refreshAccess(false);
}
