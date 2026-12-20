import { createProject } from "../src/domain/project";
import { describe, it, expect } from "vitest";
import {
  createOwnerScope,
  captureGuestTransfer,
  bindGuestTransfer,
  pendingGuestTransfer,
  consumeGuestTransfer,
  selectVerifiedOwner,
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

it("binds an explicit document-only guest snapshot to only its first verified owner and never exposes it to B", () => {
  const guest = selectVerifiedOwner(null, true);
  const native = createProject("Unshared guest native project");
  guest.captureNative = () => native;
  const transfer = captureGuestTransfer();
  expect(transfer?.document.name).toBe(native.name);
  expect(bindGuestTransfer({ ...transfer! }, "verified-A")).toBe(false);
  const a = selectVerifiedOwner("verified-A");
  expect(bindGuestTransfer(transfer!, "verified-A")).toBe(true);
  expect(pendingGuestTransfer(a)?.document.name).toBe(native.name);
  const secondGuest = selectVerifiedOwner(null, true);
  secondGuest.captureNative = () =>
    createProject("Second explicitly held guest draft");
  const second = captureGuestTransfer()!;
  selectVerifiedOwner("verified-A");
  expect(bindGuestTransfer(second, "verified-A")).toBe(true);
  const b = selectVerifiedOwner("verified-B");
  expect(pendingGuestTransfer(b)).toBeNull();
  expect(pendingGuestTransfer(a)).toBeNull();
  expect(bindGuestTransfer(transfer!, "verified-B")).toBe(false);
  const nextA = selectVerifiedOwner("verified-A");
  expect(pendingGuestTransfer(nextA)?.token).toBe(transfer!.token);
  expect(consumeGuestTransfer(nextA, transfer!.token)).toBe(true);
  expect(pendingGuestTransfer(nextA)?.token).toBe(second.token);
  expect(consumeGuestTransfer(nextA, second.token)).toBe(true);
  expect(pendingGuestTransfer(nextA)).toBeNull();
  selectVerifiedOwner(null, true);
});
