import { privateWorkspaceEnabled } from "./storage/privateFeatureConfig";
import { createPortal } from "react-dom";
import { PrivateAccountPanel } from "./features/PrivateAccountPanel";
import type { Locale } from "./i18n";
import React, {
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { currentOwnerScope, subscribeOwnerScope } from "./storage/ownerScope";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import "./product-shell.css";
import { mountProductAccount } from "./product-account.js";
class Boundary extends React.Component<
  { children: React.ReactNode },
  { error: string }
> {
  state = { error: "" };
  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }
  render() {
    return this.state.error ? (
      <main
        style={{
          padding: 40,
          fontFamily: "system-ui",
          color: "#e9f4fb",
          background: "#0b1220",
          minHeight: "100vh",
        }}
      >
        <h1>AdigunPowerLab</h1>
        <h2>The workspace could not be displayed</h2>
        <p>{this.state.error}</p>
        <p>Your saved projects have not been deleted.</p>
        <button onClick={() => location.reload()}>Reload workspace</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
const productAccountsEnabled =
  location.hostname === "adigunpowerlab.hephzibahbehulah.com" ||
  import.meta.env.VITE_PRODUCT_ACCOUNTS === "true";

function OwnedApplication() {
  const owner = useSyncExternalStore(
    subscribeOwnerScope,
    currentOwnerScope,
    currentOwnerScope,
  );
  useLayoutEffect(() => {
    document.getElementById("root")!.dataset.ownerInstance = owner.instance;
    document.body.classList.remove("powerlab-owner-check");
  }, [owner.instance]);
  const profileTarget = document.querySelector("[data-private-profile]");
  const [locale, setLocale] = useState(
    (document.documentElement.lang || "en") as Locale,
  );
  useEffect(() => {
    const observer = new MutationObserver(() =>
      setLocale((document.documentElement.lang || "en") as Locale),
    );
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <App
        key={owner.instance}
        accountLauncherRef={
          productAccountsEnabled ? mountProductAccount : undefined
        }
      />
      {privateWorkspaceEnabled &&
        owner.userId &&
        profileTarget &&
        createPortal(
          <PrivateAccountPanel
            key={owner.instance}
            owner={owner}
            locale={locale}
          />,
          profileTarget,
        )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <OwnedApplication />
  </Boundary>,
);
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
