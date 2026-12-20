import {
  currentOwnerScope,
  assertOwnerScope,
  type OwnerScope,
} from "./ownerScope";
import { parseBillJson, type BillDocument } from "../import-export/reports";
import { openPowerLabDatabase } from "./database";
import { readCommitted } from "./transactions";

export type StoredDraft = { key: string; revision: string; bill: BillDocument };
type LiveDraft = {
  bill: BillDocument;
  revision: string | null;
  dirty: boolean;
};
const ownerDrafts = new Map<string, Map<string, LiveDraft>>();
const scopeViews = new WeakMap<OwnerScope, Map<string, LiveDraft>>();
export function liveDraftsFor(
  owner: OwnerScope = currentOwnerScope(),
): Map<string, LiveDraft> {
  const existing = scopeViews.get(owner);
  if (existing) return existing;
  const key = owner.userId ? "user/" + owner.userId : "guest/" + owner.instance;
  let rows = ownerDrafts.get(key);
  if (!rows) {
    rows = new Map();
    try {
      const saved = JSON.parse(
        localStorage.getItem(owner.preferencePrefix + "billing-recovery-v1") ??
          "[]",
      );
      if (Array.isArray(saved))
        for (const item of saved) {
          if (
            Array.isArray(item) &&
            typeof item[0] === "string" &&
            typeof item[1]?.dirty === "boolean"
          ) {
            const bill = parseBillJson(JSON.stringify(item[1].bill));
            rows.set(item[0], {
              bill,
              revision:
                typeof item[1].revision === "string" ? item[1].revision : null,
              dirty: item[1].dirty,
            });
          }
        }
    } catch {
      /* Unknown/malformed recovery is never adopted from another owner. */
    }
    ownerDrafts.set(key, rows);
  }
  const persist = () => {
    try {
      localStorage.setItem(
        owner.preferencePrefix + "billing-recovery-v1",
        JSON.stringify([...rows!]),
      );
    } catch {
      if (typeof window !== "undefined")
        window.dispatchEvent(
          new CustomEvent("powerlab-storage-warning", {
            detail:
              "Billing recovery could not be saved in this browser. Export your unsaved bill before leaving.",
          }),
        );
    }
  };
  const view = new Proxy(rows, {
    get(target, property) {
      if (property === "size") return owner.active ? target.size : 0;
      if (property === "get")
        return (id: string) => (owner.active ? target.get(id) : undefined);
      if (property === "has")
        return (id: string) => owner.active && target.has(id);
      if (property === "set")
        return (id: string, value: LiveDraft) => {
          if (owner.active) {
            target.set(id, value);
            persist();
          }
          return view;
        };
      if (property === "delete")
        return (id: string) => {
          if (!owner.active) return false;
          const changed = target.delete(id);
          persist();
          return changed;
        };
      if (property === "clear")
        return () => {
          if (owner.active) {
            target.clear();
            persist();
          }
        };
      if (property === "forEach")
        return (
          callback: (
            value: LiveDraft,
            key: string,
            map: Map<string, LiveDraft>,
          ) => void,
        ) => {
          if (owner.active)
            target.forEach((value, key) => callback(value, key, view));
        };
      if (
        property === Symbol.iterator ||
        property === "values" ||
        property === "entries" ||
        property === "keys"
      )
        return (...args: unknown[]) => {
          const source = owner.active ? target : new Map();
          const method = Reflect.get(source, property, source);
          const iterator = method.apply(source, args);
          return {
            next: () =>
              owner.active ? iterator.next() : { done: true, value: undefined },
            [Symbol.iterator]() {
              return this;
            },
          };
        };
      const value = Reflect.get(target, property, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  scopeViews.set(owner, view);
  return view;
}
// Compatibility reads (e.g. the unload warning) see only the current verified owner.
export const liveDrafts = new Proxy(new Map<string, LiveDraft>(), {
  get(_target, key) {
    const view = liveDraftsFor();
    const value = Reflect.get(view, key, view);
    return typeof value === "function" ? value.bind(view) : value;
  },
});

export async function loadDraft(
  key: string,
  owner: OwnerScope = currentOwnerScope(),
): Promise<StoredDraft | undefined> {
  const db = await openPowerLabDatabase(owner);
  const value = (await readCommitted(db, "bills", (store) =>
    store.get(key),
  )) as StoredDraft | undefined;
  if (value && (value.key !== key || typeof value.revision !== "string"))
    throw new Error("Invalid billing storage metadata.");
  return value
    ? { ...value, bill: parseBillJson(JSON.stringify(value.bill)) }
    : undefined;
}
export async function saveDraft(
  key: string,
  document: BillDocument,
  expected: string | null,
  owner: OwnerScope = currentOwnerScope(),
): Promise<string> {
  if (!key || key.length > 240)
    throw new Error("A valid project is required for billing saving.");
  const bill = parseBillJson(JSON.stringify(document)),
    db = await openPowerLabDatabase(owner);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["bills", "projects"], "readwrite"),
      store = tx.objectStore("bills");
    const read = store.get(key),
      owner = tx.objectStore("projects").get(key);
    let revision = "",
      conflict = false;
    owner.onsuccess = () => {
      if (owner.result?.deleted) {
        conflict = true;
        tx.abort();
      }
    };
    read.onsuccess = () => {
      if ((read.result?.revision ?? null) !== expected) {
        conflict = true;
        tx.abort();
        return;
      }
      revision = crypto.randomUUID();
      store.put({ key, revision, bill } satisfies StoredDraft);
    };
    tx.oncomplete = () => resolve(revision);
    tx.onerror = tx.onabort = () =>
      reject(new Error(conflict ? "conflict" : "storage"));
  });
}

/** Includes a live unsaved billing draft, when the current session has one. */
export async function loadBillingDocument(
  projectId: string,
  owner: OwnerScope = currentOwnerScope(),
): Promise<BillDocument | null> {
  assertOwnerScope(owner);
  const live = liveDraftsFor(owner).get(projectId);
  if (live) return structuredClone(live.bill);
  const stored = await loadDraft(projectId, owner);
  return stored ? structuredClone(stored.bill) : null;
}

export async function saveBillingDocument(
  projectId: string,
  document: BillDocument,
  owner: OwnerScope = currentOwnerScope(),
): Promise<void> {
  const stored = await loadDraft(projectId, owner);
  const live = liveDraftsFor(owner).get(projectId);
  const revision = await saveDraft(
    projectId,
    document,
    live ? live.revision : (stored?.revision ?? null),
    owner,
  );
  acceptRestoredBilling(projectId, document, revision, owner);
}

export function acceptRestoredBilling(
  projectId: string,
  bill: BillDocument,
  revision: string,
  owner: OwnerScope = currentOwnerScope(),
): void {
  assertOwnerScope(owner);
  liveDraftsFor(owner).set(projectId, {
    bill: structuredClone(bill),
    revision,
    dirty: false,
  });
  if (typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent("adigun-billing-restored", { detail: { projectId } }),
    );
}
