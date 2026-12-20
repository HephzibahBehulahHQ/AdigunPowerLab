import { describe, it, expect } from "vitest";
import {
  createOwnerScope,
  invalidateOwnerScope,
  assertOwnerScope,
  ownTransaction,
} from "../src/storage/ownerScope";
describe("immutable native owner scope", () => {
  it("isolates stable account databases and unrepeatable guest documents", () => {
    const a = createOwnerScope("registered-A"),
      b = createOwnerScope("registered-B"),
      guest = createOwnerScope(null),
      clone = createOwnerScope(null);
    expect(a.databaseName).not.toBe(b.databaseName);
    expect(createOwnerScope("registered-A").databaseName).toBe(a.databaseName);
    expect(guest.databaseName).not.toBe(clone.databaseName);
    expect(a.databaseName).not.toBe("AdigunPowerLab");
    expect(a.preferencePrefix).not.toBe(b.preferencePrefix);
  });
  it("invalidates an old A scope permanently across A→B→A and aborts its pending transactions", () => {
    const a = createOwnerScope("registered-A");
    let aborted = false;
    const events = new EventTarget();
    const transaction = Object.assign(events, {
      abort() {
        aborted = true;
        events.dispatchEvent(new Event("abort"));
      },
    }) as unknown as IDBTransaction;
    ownTransaction(a, transaction);
    invalidateOwnerScope(a);
    expect(aborted).toBe(true);
    expect(a.pendingTransactions.size).toBe(0);
    createOwnerScope("registered-B");
    const nextA = createOwnerScope("registered-A");
    expect(() => assertOwnerScope(a)).toThrow("Account workspace changed");
    expect(nextA.instance).not.toBe(a.instance);
  });
});
