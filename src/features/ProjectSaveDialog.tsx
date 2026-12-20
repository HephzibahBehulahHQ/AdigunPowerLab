import { privateWorkspaceEnabled } from "../storage/privateFeatureConfig";
import { useState } from "react";
import type { Project } from "../domain/types";
import type { Locale } from "../i18n";
import { Modal, Field } from "./ui";
import { assertOwnerScope, type OwnerScope } from "../storage/ownerScope";
import { saveCloudProject } from "../storage/privateCloud";
import { currentAccountIdentity } from "../product-account.js";
import { downloadFile, safeName } from "../import-export/files";
const copy = {
  en: [
    "Save project",
    "Project name",
    "Choose a destination",
    "Save in this browser",
    "Save on this device…",
    "Save in my account",
    "Cancel",
    "Save",
    "A system file chooser will open. If unsupported, your browser will download the file; its download settings choose the folder.",
    "Download requested; check your browser downloads.",
    "File written and closed.",
    "Saved in this browser.",
    "Saved in your private account.",
  ],
  de: [
    "Projekt speichern",
    "Projektname",
    "Speicherziel wählen",
    "In diesem Browser speichern",
    "Auf diesem Gerät speichern…",
    "In meinem Konto speichern",
    "Abbrechen",
    "Speichern",
    "Die Dateiauswahl öffnet sich. Ohne Unterstützung lädt der Browser die Datei herunter; seine Einstellungen bestimmen den Ordner.",
    "Download angefordert; Browser-Downloads prüfen.",
    "Datei geschrieben und geschlossen.",
    "In diesem Browser gespeichert.",
    "Im privaten Konto gespeichert.",
  ],
  yo: [
    "Fi iṣẹ́ pamọ́",
    "Orúkọ iṣẹ́",
    "Yan ibi ìpamọ́",
    "Fi pamọ́ nínú aṣàwákiri yìí",
    "Fi pamọ́ sí ẹ̀rọ yìí…",
    "Fi pamọ́ sínú àkọọlẹ mi",
    "Fagilé",
    "Fi pamọ́",
    "Àṣàyàn fáìlì ẹ̀rọ yóò ṣí. Bí kò bá ṣeé ṣe, aṣàwákiri yóò gba fáìlì náà sí ibi tí ètò rẹ̀ yàn.",
    "A ti béèrè gbígbà fáìlì; ṣàyẹ̀wò àwọn fáìlì tí o gbà.",
    "A kọ fáìlì, a sì ti pa á.",
    "A fi pamọ́ nínú aṣàwákiri yìí.",
    "A fi pamọ́ sínú àkọọlẹ àdáni rẹ.",
  ],
  pcm: [
    "Save project",
    "Project name",
    "Choose where to save",
    "Save inside this browser",
    "Save for this device…",
    "Save for my account",
    "Cancel",
    "Save",
    "System file chooser go open. If browser no support am, e go download file; browser download settings choose folder.",
    "Download don start; check browser downloads.",
    "File don write and close.",
    "Saved inside this browser.",
    "Saved for your private account.",
  ],
};
type PickerWindow = Window & {
  showSaveFilePicker?: (options: unknown) => Promise<{
    createWritable: () => Promise<{
      write: (data: string) => Promise<void>;
      close: () => Promise<void>;
      abort?: () => Promise<void>;
    }>;
  }>;
};
export function ProjectSaveDialog({
  project,
  owner,
  locale,
  cloudRevision,
  saveBrowser,
  done,
  close,
}: {
  project: Project;
  owner: OwnerScope;
  locale: Locale;
  cloudRevision: number | null;
  saveBrowser: (project: Project) => Promise<unknown>;
  done: (project: Project, message: string, cloudRevision?: number) => void;
  close: () => void;
}) {
  const t = copy[locale] || copy.en;
  const [name, setName] = useState(project.name);
  const [destination, setDestination] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = async () => {
    if (busy) return;
    setError("");
    const title = name.trim();
    if (!title || title.length > 240) return;
    const next = {
      ...structuredClone(project),
      name: title,
      revision: project.revision + (title !== project.name ? 1 : 0),
      updatedAt: new Date().toISOString(),
    };
    // This call is deliberately made synchronously in the user activation handler.
    const picker = (window as PickerWindow).showSaveFilePicker;
    setBusy(true);
    try {
      assertOwnerScope(owner);
      const selected =
        destination === "file" && picker
          ? picker.call(window, {
              suggestedName: safeName(title) + ".powerlab.json",
              types: [
                {
                  description: "PowerLab native project",
                  accept: { "application/json": [".powerlab.json"] },
                },
              ],
            })
          : null;

      if (destination === "browser") {
        await saveBrowser(next);
        assertOwnerScope(owner);
        done(next, t[11]);
      } else if (destination === "cloud") {
        const saved = await saveCloudProject(owner, next, cloudRevision);
        assertOwnerScope(owner);
        window.dispatchEvent(
          new CustomEvent("powerlab-cloud-project-saved", {
            detail: { owner: owner.instance },
          }),
        );
        done(next, t[12], saved.revision);
      } else if (destination === "file") {
        const handle = selected ? await selected : null;
        assertOwnerScope(owner);
        if (owner.userId) {
          const identity = currentAccountIdentity();
          const response = await fetch("/api/account", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ step: "session" }),
          });
          const verified = await response.json();
          assertOwnerScope(owner);
          if (
            !response.ok ||
            verified.step !== "signed-in" ||
            verified.user?.id !== owner.userId ||
            verified.loginNonce !== identity?.nonce
          )
            throw new Error("Sign in again before saving private work.");
        }
        if (handle) {
          const writable = await handle.createWritable();
          try {
            assertOwnerScope(owner);
            await writable.write(JSON.stringify(next, null, 2));
            assertOwnerScope(owner);
            await writable.close();
          } catch (error) {
            try {
              await writable.abort?.();
            } catch {
              // Keep the original write or ownership error.
            }
            throw error;
          }
          assertOwnerScope(owner);
          done(next, t[10]);
        } else {
          downloadFile(
            safeName(title) + ".powerlab.json",
            JSON.stringify(next, null, 2),
            "application/json",
          );
          done(next, t[9]);
        }
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      title={t[0]}
      onClose={() => {
        if (!busy) close();
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <div className="modal-body">
          <Field label={t[1]}>
            <input
              required
              maxLength={240}
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={busy}
            />
          </Field>
          <Field label={t[2]}>
            <select
              required
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              disabled={busy}
            >
              <option value="">—</option>
              <option value="browser">{t[3]}</option>
              <option value="file">
                {(window as PickerWindow).showSaveFilePicker
                  ? t[4]
                  : {
                      en: "Download a file",
                      de: "Datei herunterladen",
                      yo: "Gba fáìlì sí ẹ̀rọ",
                      pcm: "Download a file",
                    }[locale]}
              </option>
              <option
                value="cloud"
                disabled={!owner.userId || !privateWorkspaceEnabled}
              >
                {t[5]}
              </option>
            </select>
          </Field>
          {!privateWorkspaceEnabled && (
            <p>
              {
                {
                  en: "Private cloud saving awaits hosted acceptance.",
                  de: "Private Cloud-Speicherung wartet auf die gehostete Abnahme.",
                  yo: "Ìfipamọ́ awọsánmà àdáni ń dúró de ìdánwò gidi.",
                  pcm: "Private cloud save dey wait for real hosted acceptance.",
                }[locale]
              }
            </p>
          )}
          {destination === "file" && <p>{t[8]}</p>}
          {error && <p role="alert">{error}</p>}
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="button"
            disabled={busy}
            onClick={close}
          >
            {t[6]}
          </button>
          <button
            className="button primary"
            disabled={busy || !destination || !name.trim()}
          >
            {t[7]}
          </button>
        </div>
      </form>
    </Modal>
  );
}
