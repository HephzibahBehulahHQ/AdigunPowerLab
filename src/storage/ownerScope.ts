/** Immutable account ownership for native browser data. Unknown old databases stay quarantined. */
export interface OwnerScope {
  readonly userId: string | null;
  readonly instance: string;
  readonly databaseName: string;
  readonly preferencePrefix: string;
  readonly pendingTransactions: Set<IDBTransaction>;
  active: boolean;
  captureNative?: () => import("../domain/types").Project | null;
}
export function createOwnerScope(userId: string | null): OwnerScope {
  if (userId !== null && (!userId || userId.length > 200))
    throw new Error("Verified owner identity required");
  const instance = crypto.randomUUID();
  const suffix = userId
    ? "user/" + encodeURIComponent(userId)
    : "guest-document/" + instance;
  return {
    userId,
    instance,
    databaseName: "AdigunPowerLab/private-v3/" + suffix,
    preferencePrefix: "adigunpowerlab/private-v3/" + suffix + "/",
    pendingTransactions: new Set(),
    active: true,
  };
}
// A guest may refresh the same tab. Never restore an unrelated visit, a
// duplicated tab, or a previous account from a shared browser preference.
const guestKey = "adigunpowerlab.guest-reload.v1";
function browserScope(userId: string | null, boot = false): OwnerScope {
  const fresh = createOwnerScope(userId);
  try {
    const previous = sessionStorage.getItem(guestKey);
    sessionStorage.removeItem(guestKey);
    if (userId) return fresh;
    const navigation = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    const resume =
      boot &&
      navigation?.type === "reload" &&
      previous &&
      /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(previous);
    const id = resume ? previous : fresh.instance;
    sessionStorage.setItem(guestKey, id);
    if (resume)
      return {
        ...fresh,
        databaseName: "AdigunPowerLab/private-v3/guest-document/" + id,
        preferencePrefix:
          "adigunpowerlab/private-v3/guest-document/" + id + "/",
      };
  } catch {
    /* Denied storage leaves a new document-only guest. */
  }
  return fresh;
}
let scope = browserScope(null, true);
const listeners = new Set<() => void>();
export const currentOwnerScope = () => scope;
export function subscribeOwnerScope(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function assertOwnerScope(owner: OwnerScope) {
  if (!owner.active) throw new Error("Account workspace changed");
}
export function invalidateOwnerScope(owner: OwnerScope) {
  owner.active = false;
  owner.captureNative = undefined;
  for (const transaction of owner.pendingTransactions) {
    try {
      transaction.abort();
    } catch {
      /* Already completed; never reassign it. */
    }
  }
  owner.pendingTransactions.clear();
}
export function selectVerifiedOwner(
  userId: string | null,
  forceGuestReset = false,
) {
  if (scope.userId === userId && !forceGuestReset) return scope;
  invalidateOwnerScope(scope);
  scope = browserScope(userId);
  for (const listener of listeners) listener();
  return scope;
}
export function ownTransaction(owner: OwnerScope, transaction: IDBTransaction) {
  assertOwnerScope(owner);
  owner.pendingTransactions.add(transaction);
  const finished = () => owner.pendingTransactions.delete(transaction);
  transaction.addEventListener("complete", finished, { once: true });
  transaction.addEventListener("abort", finished, { once: true });
  transaction.addEventListener("error", finished, { once: true });
  return transaction;
}

/** Private browser drafts have the same immutable ownership as IndexedDB records. */
export function ownerStorage(
  owner: OwnerScope = currentOwnerScope(),
): Pick<Storage, "getItem" | "setItem" | "removeItem"> {
  return {
    getItem(key) {
      if (!owner.active) return null;
      try {
        return localStorage.getItem(owner.preferencePrefix + key);
      } catch {
        return null;
      }
    },
    setItem(key, value) {
      assertOwnerScope(owner);
      localStorage.setItem(owner.preferencePrefix + key, value);
    },
    removeItem(key) {
      assertOwnerScope(owner);
      localStorage.removeItem(owner.preferencePrefix + key);
    },
  };
}

// Document-only provenance. No shared/sessionStorage continuity can be cloned into another page.
export interface GuestTransfer {
  readonly token: string;
  readonly document: import("../domain/types").Project;
  readonly sourceInstance: string;
}
const provenTransfers = new WeakSet<GuestTransfer>();
const ownerTransfers = new Map<string, GuestTransfer[]>();
export function captureGuestTransfer(): GuestTransfer | null {
  if (!scope.active || scope.userId || !scope.captureNative) return null;
  const document = scope.captureNative();
  if (!document) return null;
  const transfer = Object.freeze({
    token: crypto.randomUUID(),
    sourceInstance: scope.instance,
    document: structuredClone(document),
  });
  provenTransfers.add(transfer);
  return transfer;
}
export function bindGuestTransfer(transfer: GuestTransfer, userId: string) {
  if (
    !provenTransfers.has(transfer) ||
    !scope.active ||
    scope.userId !== userId
  )
    return false;
  ownerTransfers.set(userId, [...(ownerTransfers.get(userId) || []), transfer]);
  provenTransfers.delete(transfer);
  return true;
}
export function pendingGuestTransfer(owner: OwnerScope) {
  if (!owner.active || !owner.userId) return null;
  return ownerTransfers.get(owner.userId)?.[0] || null;
}
export function consumeGuestTransfer(owner: OwnerScope, token: string) {
  if (!owner.active || !owner.userId) return false;
  const transfers = ownerTransfers.get(owner.userId) || [];
  if (!transfers.some((item) => item.token === token)) return false;
  const remaining = transfers.filter((item) => item.token !== token);
  if (remaining.length) ownerTransfers.set(owner.userId, remaining);
  else ownerTransfers.delete(owner.userId);
  return true;
}
