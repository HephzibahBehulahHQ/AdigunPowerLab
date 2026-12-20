import { privateWorkspaceEnabled } from "./privateFeatureConfig";
import { currentAccountIdentity } from "../product-account.js";
import { assertOwnerScope, type OwnerScope } from "./ownerScope";
import { validateProjectImport } from "../domain/project";
import type { Project } from "../domain/types";
export interface CloudProject {
  id: string;
  name: string;
  document: Project;
  revision: number;
  updatedAt: string;
}
export interface PrivateProfile {
  displayName: string;
  avatar: string | null;
  revision: number;
  updatedAt: string;
}
export async function cloudRequest(
  owner: OwnerScope,
  operation: string,
  payload: Record<string, unknown> = {},
  signal?: AbortSignal,
) {
  if (!privateWorkspaceEnabled)
    throw new Error("Private features await hosted acceptance");
  assertOwnerScope(owner);
  const identity = currentAccountIdentity();
  if (!identity || identity.id !== owner.userId)
    throw new Error("Verified account required");
  const nonce = identity.nonce;
  const response = await fetch("/api/account", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      step: "workspace",
      expectedUserId: identity.id,
      expectedLoginNonce: nonce,
      payload: { operation, ...payload },
    }),
    signal,
  });
  const result = await response.json();
  assertOwnerScope(owner);
  const current = currentAccountIdentity();
  if (current?.id !== identity.id || current.nonce !== nonce)
    throw new Error("Account workspace changed");
  if (!response.ok || result.step !== "workspace" || result.data?.ok !== true)
    throw new Error(result.error || "Private account storage unavailable");
  return result.data;
}
export async function readCloudProject(owner: OwnerScope, id: string) {
  const result = await cloudRequest(owner, "project-read", { id });
  const item = result.project as CloudProject;
  const checked = validateProjectImport(item?.document);
  if (
    !checked.valid ||
    checked.project?.id !== id ||
    !Number.isInteger(item.revision)
  )
    throw new Error("Invalid native cloud project");
  return { ...item, document: checked.project };
}
export async function saveCloudProject(
  owner: OwnerScope,
  document: Project,
  expectedRevision: number | null,
) {
  const checked = validateProjectImport(document);
  if (!checked.valid || !checked.project)
    throw new Error("Invalid native project");
  return (
    await cloudRequest(owner, "project-save", {
      id: document.id,
      document: checked.project,
      expectedRevision,
    })
  ).project as CloudProject;
}
/** Decode selected raster pixels and re-encode a private PNG; never retain source metadata/markup. */
export async function privateAvatar(file: File, owner: OwnerScope) {
  assertOwnerScope(owner);
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 2 * 1024 * 1024
  )
    throw new Error("Choose a PNG, JPEG or WebP under 2MiB");
  const bitmap = await createImageBitmap(file);
  try {
    assertOwnerScope(owner);
    if (
      !bitmap.width ||
      !bitmap.height ||
      bitmap.width > 8192 ||
      bitmap.height > 8192
    )
      throw new Error("Image dimensions exceed the supported limit");
    const scale = Math.min(1, 384 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image conversion unavailable");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL("image/png");
    assertOwnerScope(owner);
    if (data.length > 350000)
      throw new Error("Profile photo is too detailed; choose a smaller image");
    return data;
  } finally {
    bitmap.close();
  }
}
