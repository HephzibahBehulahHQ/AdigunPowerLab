/** Immutable account ownership for native browser data. Unknown old databases stay quarantined. */
export interface OwnerScope {
  readonly userId: string | null;
  readonly instance: string;
  readonly databaseName: string;
  readonly preferencePrefix: string;
  readonly pendingTransactions: Set<IDBTransaction>;
  active: boolean;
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
let scope = createOwnerScope(null);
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
  if (scope.userId === userId && !(forceGuestReset && userId === null))
    return scope;
  invalidateOwnerScope(scope);
  scope = createOwnerScope(userId);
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
