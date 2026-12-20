import "./product-account.css";
import {
  captureGuestTransfer,
  bindGuestTransfer,
  selectVerifiedOwner,
  currentOwnerScope,
} from "./storage/ownerScope";

async function accountRequest(data, signal) {
  const response = await fetch("/api/account", {
    method: "POST",
    credentials: "same-origin",
    signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error);
    error.retryAfter = response.headers.get("Retry-After");
    throw error;
  }
  return result;
}

const accountTranslations = {
  de: {
    Action: "Aktion",
    "Sign in": "Anmelden",
    "Create account": "Konto erstellen",
    "Reset password": "Passwort zurücksetzen",
    Email: "E-Mail",
    Password: "Passwort",
    "Email code": "E-Mail-Code",
    "Send email code": "E-Mail-Code senden",
    "Verify email code": "E-Mail-Code bestätigen",
    "Start again": "Neu beginnen",
    "Start four-minute trial": "Vierminütige Testphase starten",
    "Back to tools": "Zurück zu den Werkzeugen",
    "Sign out": "Abmelden",
    "Use your own PowerLab account, or try the tools for four minutes.":
      "Melden Sie sich mit Ihrem PowerLab-Konto an oder testen Sie die Werkzeuge vier Minuten.",
    "Enter the code sent to your email.":
      "Geben Sie den an Ihre E-Mail gesendeten Code ein.",
    "Account service unavailable. Try again.":
      "Kontodienst nicht verfügbar. Versuchen Sie es erneut.",
    "Your session ended. Sign in to continue.":
      "Ihre Sitzung ist abgelaufen. Melden Sie sich erneut an.",
    "Your guest trial ended. Sign in to continue.":
      "Ihre Testphase ist abgelaufen. Melden Sie sich an.",
    "Account created and verified. Sign in with your password and a fresh email code.":
      "Konto erstellt und bestätigt. Melden Sie sich mit Passwort und einem neuen E-Mail-Code an.",
    "Password updated. Sign in with your new password and a fresh email code.":
      "Passwort aktualisiert. Melden Sie sich mit dem neuen Passwort und einem neuen E-Mail-Code an.",
    "Check your PowerLab email and password.":
      "Prüfen Sie E-Mail und Passwort Ihres PowerLab-Kontos.",
    "That code is incorrect or expired.":
      "Dieser Code ist falsch oder abgelaufen.",
    "Request a new email code to continue.":
      "Fordern Sie einen neuen E-Mail-Code an.",
    "Try signing in or resetting your PowerLab password.":
      "Melden Sie sich an oder setzen Sie Ihr PowerLab-Passwort zurück.",
    "Too many requests. Wait a minute and try again.":
      "Zu viele Anfragen. Warten Sie eine Minute und versuchen Sie es erneut.",
  },
  yo: {
    Action: "Ìgbésẹ̀",
    "Sign in": "Wọlé",
    "Create account": "Ṣẹ̀dá àkọọlẹ",
    "Reset password": "Ṣàtúnṣe ọ̀rọ̀ aṣínà",
    Email: "Ímeèlì",
    Password: "Ọ̀rọ̀ aṣínà",
    "Email code": "Kóòdù ímeèlì",
    "Send email code": "Fi kóòdù ímeèlì ránṣẹ́",
    "Verify email code": "Jẹ́rìí kóòdù ímeèlì",
    "Start again": "Bẹ̀rẹ̀ lẹ́ẹ̀kan sí i",
    "Start four-minute trial": "Bẹ̀rẹ̀ ìdánwò ìṣẹ́jú mẹ́rin",
    "Back to tools": "Padà sí irinṣẹ́",
    "Sign out": "Jáde",
    "Use your own PowerLab account, or try the tools for four minutes.":
      "Lo àkọọlẹ PowerLab rẹ tàbí dán àwọn irinṣẹ́ wò fún ìṣẹ́jú mẹ́rin.",
    "Enter the code sent to your email.":
      "Tẹ kóòdù tí a fi ránṣẹ́ sí ímeèlì rẹ.",
    "Account service unavailable. Try again.":
      "Iṣẹ́ àkọọlẹ kò sí. Gbìyànjú lẹ́ẹ̀kan sí i.",
    "Your session ended. Sign in to continue.":
      "Àkókò rẹ ti parí. Wọlé láti tẹ̀síwájú.",
    "Your guest trial ended. Sign in to continue.":
      "Ìdánwò àlejò rẹ ti parí. Wọlé láti tẹ̀síwájú.",
    "Account created and verified. Sign in with your password and a fresh email code.":
      "A ti ṣẹ̀dá, a sì ti jẹ́rìí àkọọlẹ rẹ. Wọlé pẹ̀lú ọ̀rọ̀ aṣínà àti kóòdù ímeèlì tuntun.",
    "Password updated. Sign in with your new password and a fresh email code.":
      "A ti yí ọ̀rọ̀ aṣínà padà. Wọlé pẹ̀lú ọ̀rọ̀ aṣínà àti kóòdù ímeèlì tuntun.",
    "Check your PowerLab email and password.":
      "Ṣàyẹ̀wò ímeèlì àti ọ̀rọ̀ aṣínà PowerLab rẹ.",
    "That code is incorrect or expired.":
      "Kóòdù náà kò tọ́ tàbí àkókò rẹ ti parí.",
    "Request a new email code to continue.":
      "Béèrè kóòdù ímeèlì tuntun láti tẹ̀síwájú.",
    "Try signing in or resetting your PowerLab password.":
      "Gbìyànjú láti wọlé tàbí ṣàtúnṣe ọ̀rọ̀ aṣínà PowerLab rẹ.",
    "Too many requests. Wait a minute and try again.":
      "Ìbéèrè ti pọ̀ jù. Dúró fún ìṣẹ́jú kan, kí o tún gbìyànjú.",
  },
  pcm: {
    Action: "Wetin you wan do",
    "Sign in": "Sign in",
    "Create account": "Create account",
    "Reset password": "Reset password",
    Email: "Email",
    Password: "Password",
    "Email code": "Email code",
    "Send email code": "Send email code",
    "Verify email code": "Check email code",
    "Start again": "Start again",
    "Start four-minute trial": "Start four-minute trial",
    "Back to tools": "Go back to tools",
    "Sign out": "Sign out",
    "Use your own PowerLab account, or try the tools for four minutes.":
      "Use your own PowerLab account, or try the tools for four minutes.",
    "Enter the code sent to your email.":
      "Enter the code we send to your email.",
    "Account service unavailable. Try again.":
      "Account service no dey available. Try again.",
    "Your session ended. Sign in to continue.":
      "Your session don end. Sign in make you continue.",
    "Your guest trial ended. Sign in to continue.":
      "Your guest trial don end. Sign in make you continue.",
    "Account created and verified. Sign in with your password and a fresh email code.":
      "Account don create and verify. Sign in with your password and fresh email code.",
    "Password updated. Sign in with your new password and a fresh email code.":
      "Password don update. Sign in with your new password and fresh email code.",
    "Check your PowerLab email and password.":
      "Check your PowerLab email and password.",
    "That code is incorrect or expired.":
      "That code no correct or e don expire.",
    "Request a new email code to continue.":
      "Ask for fresh email code make you continue.",
    "Try signing in or resetting your PowerLab password.":
      "Try sign in or reset your PowerLab password.",
    "Too many requests. Wait a minute and try again.":
      "Too many requests. Wait one minute and try again.",
  },
};
const guestLabels = {
  de: [
    "Dieses Gastprojekt nach der Anmeldung ausdrücklich importieren",
    "Gastprojekt vor der Anmeldung herunterladen",
  ],
  yo: [
    "Pa iṣẹ́ àlejò yìí mọ́ fún gbígbé wọlé lẹ́yìn wíwọlé",
    "Gba iṣẹ́ àlejò sí ẹ̀rọ kí o tó wọlé",
  ],
  pcm: [
    "Keep this guest project for import after sign-in",
    "Download guest project before you sign in",
  ],
};
for (const [locale, labels] of Object.entries(guestLabels)) {
  accountTranslations[locale][
    "Keep this guest project for explicit import after sign-in"
  ] = labels[0];
  accountTranslations[locale]["Download guest project before signing in"] =
    labels[1];
}
const guestLimit =
  "Import or download before closing this tab. Pending guest imports are not restored automatically.";
accountTranslations.de[guestLimit] =
  "Vor dem Schließen dieses Tabs importieren oder herunterladen. Ausstehende Gastimporte werden nicht automatisch wiederhergestellt.";
accountTranslations.yo[guestLimit] =
  "Gbé iṣẹ́ wọlé tàbí gba á sí ẹ̀rọ kí o tó pa táàbù yìí. A kò ní dá àwọn iṣẹ́ àlejò tí kò tíì wọlé padà láìfọwọ́sí.";
accountTranslations.pcm[guestLimit] =
  "Import or download before you close this tab. Pending guest imports no go restore by themselves.";
for (const [locale, text] of Object.entries({
  de: [
    "Schließen",
    "Passwort vergessen?",
    "Passwort anzeigen",
    "Passwort verbergen",
  ],
  yo: [
    "Pa dé",
    "Ṣé o gbàgbé ọ̀rọ̀ aṣínà?",
    "Fi ọ̀rọ̀ aṣínà hàn",
    "Fi ọ̀rọ̀ aṣínà pamọ́",
  ],
  pcm: ["Close", "You forget password?", "Show password", "Hide password"],
}))
  Object.assign(accountTranslations[locale], {
    Close: text[0],
    "Forgot password?": text[1],
    "Show password": text[2],
    "Hide password": text[3],
  });
for (const [locale, text] of Object.entries({
  de: "Zu viele Anfragen. Warten Sie vor dem nächsten Versuch.",
  yo: "Ìbéèrè ti pọ̀ jù. Dúró kí o tó tún gbìyànjú.",
  pcm: "Too many requests. Wait before you try again.",
}))
  accountTranslations[locale][
    "Too many requests. Please wait before trying again."
  ] = text;
for (const [locale, text] of Object.entries({
  de: "Private Cloud- und Profilfunktionen warten auf die gehostete Abnahme.",
  yo: "Àwọn iṣẹ́ awọsánmà àti profaili àdáni ń dúró de ìdánwò gidi.",
  pcm: "Private cloud and profile features dey wait for real hosted acceptance.",
}))
  accountTranslations[locale][
    "Private cloud and profile features await hosted acceptance."
  ] = text;
function accountText(text) {
  return accountTranslations[document.documentElement.lang]?.[text] || text;
}

const errors = {
  "invalid-product-credentials": "Check your PowerLab email and password.",
  "invalid-or-expired-email-code": "That code is incorrect or expired.",
  "email-code-request-required": "Request a new email code to continue.",
  "product-account-not-authorized":
    "Try signing in or resetting your PowerLab password.",
  "wait-and-retry": "Too many requests. Please wait before trying again.",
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
        <label hidden>Action <select name="mode">
          <option value="sign-in">Sign in</option>
          <option value="register">Create account</option>
          <option value="reset-password">Reset password</option>
        </select></label>
        <label>Email <input name="email" type="email" autocomplete="email" required></label>
        <label data-password-label>Password <input name="password" type="password"
          autocomplete="current-password" minlength="12" maxlength="256" required></label>
        <button type="button" data-password-visibility aria-pressed="false">Show password</button>
      </div>
      <label data-code hidden>Email code <input name="code" inputmode="numeric"
        autocomplete="one-time-code" pattern="[0-9]{6,10}" disabled required></label>
      <div class="product-account-auth-actions"><button type="submit">Sign in</button><button type="button" data-mode="sign-in" hidden>Sign in</button><button type="button" data-mode="register">Create account</button><button type="button" data-mode="reset-password">Forgot password?</button></div>
      <label data-guest-choice><input type="checkbox" data-guest-consent>Keep this guest project for explicit import after sign-in</label>
      <button type="button" data-guest-download>Download guest project before signing in</button>
      <p>Import or download before closing this tab. Pending guest imports are not restored automatically.</p>

      <button type="button" data-restart hidden>Start again</button>
    </form>
    <p role="status"></p>
    <div data-private-profile></div>
    <p data-private-pending>Private cloud and profile features await hosted acceptance.</p>
    <div class="product-account-actions">
      <button type="button" data-guest>Start four-minute trial</button>
      <button type="button" data-close>Close</button>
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
  const challengeKey = "adigunpowerlab/pending-challenge-v1";
  let challengeId = null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(challengeKey) || "null");
    if (
      saved &&
      typeof saved.id === "string" &&
      saved.id.length <= 256 &&
      ["sign-in", "register", "reset-password"].includes(saved.mode)
    ) {
      challengeId = saved.id;
      mode.value = saved.mode;
      verifying = true;
    }
  } catch {
    /* An unavailable tab store does not grant account authority. */
  }
  const clearChallenge = () => {
    challengeId = null;
    try {
      sessionStorage.removeItem(challengeKey);
    } catch {
      /* Memory still clears. */
    }
  };
  let guestAttempt = null;
  let controller = null;
  const peer =
    typeof BroadcastChannel === "function"
      ? new BroadcastChannel("adigunpowerlab-identity-v3")
      : null;
  // Restoration needs a positive marker for this exact login. Removing a key
  // on logout does not need free quota and never touches a later login's key.
  const marker = (nonce) => "adigunpowerlab/active-login-v4/" + nonce;
  const retired = new Set();
  let volatileIdentity = null;
  function restorable(result) {
    const nonce = result.loginNonce;
    if (!nonce || retired.has(nonce)) return false;
    if (
      volatileIdentity &&
      verifiedIdentity === volatileIdentity &&
      nonce === volatileIdentity.nonce &&
      result.user?.id === volatileIdentity.id
    )
      return true;
    try {
      return localStorage.getItem(marker(nonce)) === "1";
    } catch {
      return false;
    }
  }
  function rememberLogin(nonce) {
    volatileIdentity = null;
    try {
      localStorage.setItem(marker(nonce), "1");
      if (localStorage.getItem(marker(nonce)) !== "1")
        volatileIdentity = verifiedIdentity;
    } catch {
      volatileIdentity = verifiedIdentity;
      // A fresh OTP still authorizes the current document, never automatic restore.
    }
  }
  function retireLogin(nonce) {
    if (!nonce) return;
    retired.add(nonce);
    try {
      localStorage.removeItem(marker(nonce));
      if (localStorage.getItem(marker(nonce)) === null) return;
    } catch {
      // Storage policy can change after sign-in. Also block server restoration.
    }
    try {
      document.cookie =
        "__Host-adigunpowerlab-local-logout=1; Path=/; Secure; SameSite=Lax; Max-Age=28800";
    } catch {
      // The current document still rejects this login.
    }
  }
  function invalidate(clearOwner = false, preserveChallenge = false) {
    requestRevision++;
    controller?.abort();
    controller = null;
    if (!preserveChallenge) clearChallenge();
    guestAttempt = null;
    find("[data-guest-consent]").checked = false;
    password.value = "";
    code.value = "";
    if (clearOwner) {
      volatileIdentity = null;
      verifiedIdentity = null;
      signedIn = false;
      selectVerifiedOwner(null, true);
    }
  }
  function clearPrivateWorkspace() {
    email.value = "";
    document.body.classList.add("powerlab-owner-check");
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
    password.type = "password";
    visibility.textContent = accountText("Show password");
    visibility.setAttribute("aria-pressed", "false");
    code.value = "";
    restart.hidden = !active;
    submit.textContent = accountText(
      active
        ? "Verify email code"
        : mode.value === "register"
          ? "Create account"
          : mode.value === "reset-password"
            ? "Reset password"
            : "Sign in",
    );
    for (const action of dialog.querySelectorAll("[data-mode]"))
      action.hidden = active || action.dataset.mode === mode.value;
    if (active) code.focus();
  }

  const originalText = new WeakMap();
  function localizeDialog() {
    const walker = document.createTreeWalker(dialog, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement?.closest("[data-private-profile]")) continue;
      const original = originalText.get(node) ?? node.textContent;
      originalText.set(node, original);
      const trimmed = original.trim();
      if (trimmed)
        node.textContent = original.replace(trimmed, accountText(trimmed));
    }
    submit.textContent = accountText(
      verifying
        ? "Verify email code"
        : mode.value === "register"
          ? "Create account"
          : mode.value === "reset-password"
            ? "Reset password"
            : "Sign in",
    );
    dialog.lang = document.documentElement.lang || "en";
  }
  function showAccount(manual = true) {
    localizeDialog();
    manualDialog = Boolean(manual);
    find("[data-guest-choice]").hidden = signedIn;
    find("[data-guest-download]").hidden = signedIn;
    form.hidden = signedIn;
    find("[data-private-pending]").hidden = !signedIn;
    signout.hidden = !signedIn;
    guest.hidden = !trialAvailable || !workspace.inert;
    close.hidden = false;
    setVerification(verifying);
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
      email.value = "";
      const sameContinuity =
        verifiedIdentity?.id === result.user.id &&
        verifiedIdentity?.nonce === result.loginNonce;
      if (!sameContinuity)
        verifiedIdentity = Object.freeze({
          id: result.user.id,
          nonce: result.loginNonce,
        });
      selectVerifiedOwner(
        result.user.id,
        !sameContinuity && currentOwnerScope().userId === result.user.id,
      );
    } else {
      verifiedIdentity = null;
      if (currentOwnerScope().userId) selectVerifiedOwner(null, true);
    }
    signedIn = incomingSignedIn;
    if (signedIn) clearChallenge();
    if (workspace.dataset.ownerInstance === currentOwnerScope().instance)
      document.body.classList.remove("powerlab-owner-check");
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
        message.textContent = accountText(
          signedIn
            ? "Your session ended. Sign in to continue."
            : "Your guest trial ended. Sign in to continue.",
        );
        updateAccess({ step: "guest", remainingMs: 0 });
      }, remaining);
    }
  }

  async function run(button, operation) {
    invalidate(false, true);
    const revision = requestRevision;
    controller = new AbortController();
    const signal = controller.signal;
    const valid = () => revision === requestRevision && !signal.aborted;
    button.disabled = true;
    try {
      await operation({ signal, valid });
    } catch (error) {
      if (valid()) {
        message.textContent = accountText(
          errors[error.message] || "Account service unavailable. Try again.",
        );
        if (error.retryAfter)
          message.textContent += " (Retry-After: " + error.retryAfter + ")";
      }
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
  for (const button of dialog.querySelectorAll("[data-mode]"))
    button.addEventListener("click", () => {
      mode.value = button.dataset.mode;
      mode.dispatchEvent(new Event("change"));
      localizeDialog();
    });
  const visibility = find("[data-password-visibility]");
  visibility.addEventListener("click", () => {
    password.type = password.type === "password" ? "text" : "password";
    visibility.textContent = accountText(
      password.type === "password" ? "Show password" : "Hide password",
    );
    visibility.setAttribute("aria-pressed", String(password.type === "text"));
  });
  function bindButton(button) {
    launcher?.removeEventListener("click", showAccount);
    launcher = button;
    launcher.addEventListener("click", showAccount);
    syncRoute();
  }
  async function refreshAccess(startTrial, revalidate = false) {
    invalidate(false, !signedIn);
    const revision = requestRevision;
    controller = new AbortController();
    if (revalidate) {
      document.body.classList.add("powerlab-owner-check");
      clearTimeout(timer);
      // Ordinary focus verification hides private UI but retains its immutable
      // scope until the server answers. OS file choosers legitimately return focus.
      // Peer/logout/pagehide already clear their previous scope synchronously.
      workspace.inert = inStudio();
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
      if (result.step === "signed-in" && !restorable(result)) {
        updateAccess({ step: "guest", remainingMs: 0 });
        return;
      }
      updateAccess(result);
    } catch {
      if (revision !== requestRevision) return;
      clearPrivateWorkspace();
      message.textContent = accountText(
        "Account service unavailable. Try again.",
      );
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
  function closeAccount() {
    invalidate(false, true);
    password.value = "";
    code.value = "";
    dialog.close();
    if (workspace.inert) location.hash = "";
  }
  close.addEventListener("click", closeAccount);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeAccount();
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
      if (result.step === "signed-in" && !restorable(result)) return;
      updateAccess(result);
    }),
  );
  signout.addEventListener("click", () => {
    retireLogin(verifiedIdentity?.nonce);
    clearPrivateWorkspace();
    peer?.postMessage({ type: "identity-changed" });
    showAccount(false);
    void run(signout, async ({ signal, valid }) => {
      const result = await accountRequest({ step: "sign-out" }, signal);
      if (valid() && result.step !== "signed-out")
        throw new Error("Sign out failed");
    });
  });
  find("[data-guest-download]").addEventListener("click", () => {
    const transfer = captureGuestTransfer();
    if (!transfer) return;
    const a = document.createElement("a"),
      url = URL.createObjectURL(
        new Blob([JSON.stringify(transfer.document, null, 2)], {
          type: "application/json",
        }),
      );
    a.href = url;
    a.download = "PowerLab-guest.powerlab.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const attemptChallenge = challengeId;
    const transfer = guestAttempt;
    const requestedTransfer = find("[data-guest-consent]").checked
      ? captureGuestTransfer()
      : null;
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
        try {
          sessionStorage.setItem(
            challengeKey,
            JSON.stringify({ id: challengeId, mode: credentials.mode }),
          );
        } catch {
          /* Continue in memory. */
        }
        guestAttempt = requestedTransfer
          ? {
              transfer: requestedTransfer,
              challengeId,
              email: credentials.email.trim().toLowerCase(),
            }
          : null;
        setVerification(true);
        message.textContent = accountText("Enter the code sent to your email.");
        return;
      }
      if (!attemptChallenge) throw new Error("email-code-request-required");
      const result = await accountRequest(
        { step: "verify", code: attemptCode, challengeId: attemptChallenge },
        signal,
      );
      if (!valid()) return;
      clearChallenge();
      mode.value = "sign-in";
      setVerification(false);
      password.autocomplete = "current-password";
      if (result.step === "signed-in") {
        updateAccess(result);
        if (
          transfer &&
          transfer.challengeId === attemptChallenge &&
          result.challengeId === attemptChallenge &&
          result.user?.email?.toLowerCase() === transfer.email
        )
          bindGuestTransfer(transfer.transfer, result.user.id);
        rememberLogin(result.loginNonce);
        message.textContent = "";
        peer?.postMessage({ type: "identity-changed" });
      } else
        message.textContent = accountText(
          result.step === "registered"
            ? "Account created and verified. Sign in with your password and a fresh email code."
            : "Password updated. Sign in with your new password and a fresh email code.",
        );
    });
  });
  peer?.addEventListener("message", () => {
    clearPrivateWorkspace();
    void refreshAccess(false, true);
  });
  window.addEventListener("pagehide", () => {
    if (signedIn) clearPrivateWorkspace();
    else invalidate(false, true);
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) void refreshAccess(false, true);
  });
  window.addEventListener("focus", () => {
    if (signedIn) void refreshAccess(false, true);
  });
  window.addEventListener("storage", (event) => {
    if (
      verifiedIdentity &&
      (event.key === null ||
        (event.key === marker(verifiedIdentity.nonce) &&
          event.newValue !== "1"))
    ) {
      clearPrivateWorkspace();
      showAccount(false);
    }
  });
  if (!inStudio()) void refreshAccess(false);
}
