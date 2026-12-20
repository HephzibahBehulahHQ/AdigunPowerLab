import {
  pendingGuestTransfer,
  consumeGuestTransfer,
} from "../storage/ownerScope";
import { duplicateProject } from "../domain/project";
import { saveProject } from "../storage/projects";
import { useEffect, useState } from "react";
import type { OwnerScope } from "../storage/ownerScope";
import {
  cloudRequest,
  privateAvatar,
  readCloudProject,
  type PrivateProfile,
  type CloudProject,
} from "../storage/privateCloud";
import type { Locale } from "../i18n";
const labels = {
  en: [
    "Private account",
    "Display name",
    "Profile photo (PNG/JPEG/WebP)",
    "Save profile",
    "Account projects",
    "Open",
    "Delete",
    "No saved account projects.",
    "Saved in your private account.",
    "Loading private account…",
  ],
  de: [
    "Privates Konto",
    "Anzeigename",
    "Profilfoto (PNG/JPEG/WebP)",
    "Profil speichern",
    "Kontoprojekte",
    "Öffnen",
    "Löschen",
    "Keine gespeicherten Kontoprojekte.",
    "Im privaten Konto gespeichert.",
    "Privates Konto wird geladen…",
  ],
  yo: [
    "Àkọọlẹ àdáni",
    "Orúkọ ìfihàn",
    "Fọ́tò àkọọlẹ (PNG/JPEG/WebP)",
    "Fi àkọọlẹ pamọ́",
    "Àwọn iṣẹ́ àkọọlẹ",
    "Ṣí",
    "Pa rẹ́",
    "Kò sí iṣẹ́ nínú àkọọlẹ.",
    "A fi pamọ́ sínú àkọọlẹ àdáni rẹ.",
    "Àkọọlẹ àdáni ń ṣí…",
  ],
  pcm: [
    "Private account",
    "Display name",
    "Profile photo (PNG/JPEG/WebP)",
    "Save profile",
    "Account projects",
    "Open",
    "Delete",
    "No project save for account yet.",
    "Saved for your private account.",
    "Private account dey load…",
  ],
};
export function PrivateAccountPanel({
  owner,
  locale,
}: {
  owner: OwnerScope;
  locale: Locale;
}) {
  const t = labels[locale] || labels.en;
  const [guest, setGuest] = useState(() => pendingGuestTransfer(owner));
  const [profile, setProfile] = useState<PrivateProfile | null>(null);
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [rows, setRows] = useState<Omit<CloudProject, "document">[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    void Promise.all([
      cloudRequest(owner, "profile-read", {}, abort.signal),
      cloudRequest(owner, "project-list", {}, abort.signal),
    ])
      .then(([a, b]) => {
        if (!owner.active) return;
        setProfile(a.profile);
        setName(a.profile?.displayName || "");
        setPhoto(a.profile?.avatar || null);
        setRows(b.projects);
        setReady(true);
      })
      .catch((e) => {
        if (owner.active && !abort.signal.aborted) setMessage(e.message);
      });
    return () => abort.abort();
  }, [owner]);
  useEffect(() => {
    const refresh = (event: Event) => {
      if (
        (event as CustomEvent<{ owner: string }>).detail?.owner !==
        owner.instance
      )
        return;
      void cloudRequest(owner, "project-list")
        .then((result) => {
          if (owner.active) setRows(result.projects);
        })
        .catch((e) => {
          if (owner.active) setMessage(e.message);
        });
    };
    window.addEventListener("powerlab-cloud-project-saved", refresh);
    return () =>
      window.removeEventListener("powerlab-cloud-project-saved", refresh);
  }, [owner]);
  async function run(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await work();
    } catch (e) {
      if (owner.active) setMessage((e as Error).message);
    } finally {
      if (owner.active) setBusy(false);
    }
  }
  return (
    <section aria-label={t[0]}>
      <h3>{t[0]}</h3>
      {!ready && !message && <p role="status">{t[9]}</p>}
      <label>
        {t[1]}
        <input
          maxLength={100}
          value={name}
          disabled={!ready || busy}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        {t[2]}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={!ready || busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file)
              void run(async () => setPhoto(await privateAvatar(file, owner)));
            e.target.value = "";
          }}
        />
      </label>
      {photo && <img src={photo} alt="" width={64} height={64} />}
      <button
        disabled={!ready || busy || !name.trim()}
        onClick={() =>
          void run(async () => {
            const result = await cloudRequest(owner, "profile-save", {
              displayName: name.trim(),
              avatar: photo,
              expectedRevision: profile?.revision ?? null,
            });
            if (!owner.active) return;
            setProfile(result.profile);
            setMessage(t[8]);
          })
        }
      >
        {t[3]}
      </button>
      {guest && (
        <div>
          <p>{guest.document.name}</p>
          <p>
            {
              {
                en: "Import before closing this tab; this pending copy is kept only in this document.",
                de: "Vor dem Schließen dieses Tabs importieren; diese ausstehende Kopie bleibt nur in diesem Dokument.",
                yo: "Gbé ẹ̀dà yìí wọlé kí o tó pa táàbù yìí; ó wà nínú ìwé yìí nìkan.",
                pcm: "Import before you close this tab; this pending copy dey only for this document.",
              }[locale]
            }
          </p>
          <button
            disabled={busy}
            onClick={() =>
              void run(async () => {
                const current = pendingGuestTransfer(owner);
                if (current?.token !== guest.token)
                  throw new Error(
                    "Guest draft no longer belongs to this account",
                  );
                const copy = duplicateProject(current.document);
                await saveProject(copy, undefined, owner);
                if (!owner.active) return;
                consumeGuestTransfer(owner, current.token);
                setGuest(pendingGuestTransfer(owner));
                window.dispatchEvent(
                  new CustomEvent("powerlab-open-browser-project", {
                    detail: {
                      owner: owner.instance,
                      project: { id: copy.id, document: copy },
                    },
                  }),
                );
                setMessage(
                  {
                    en: "Imported into this browser only; no cloud upload.",
                    de: "Nur in diesen Browser importiert; kein Cloud-Upload.",
                    yo: "A gbé e wọ aṣàwákiri yìí nìkan; a kò fi sí ìpamọ́ àwọsánmà.",
                    pcm: "Imported inside this browser only; no cloud upload.",
                  }[locale],
                );
              })
            }
          >
            {
              {
                en: "Import guest project as a browser copy",
                de: "Gastprojekt als Browserkopie importieren",
                yo: "Gbé iṣẹ́ àlejò wọlé gẹ́gẹ́ bí ẹ̀dà aṣàwákiri",
                pcm: "Import guest project as browser copy",
              }[locale]
            }
          </button>
        </div>
      )}
      <h3>{t[4]}</h3>
      {ready && !rows.length && <p>{t[7]}</p>}
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <strong>{row.name}</strong>
            <button
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  const project = await readCloudProject(owner, row.id);
                  if (owner.active)
                    window.dispatchEvent(
                      new CustomEvent("powerlab-open-cloud-project", {
                        detail: { owner: owner.instance, project },
                      }),
                    );
                })
              }
            >
              {t[5]}
            </button>
            <button
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  if (!window.confirm(t[6] + " " + row.name + "?")) return;
                  await cloudRequest(owner, "project-delete", {
                    id: row.id,
                    expectedRevision: row.revision,
                  });
                  if (owner.active)
                    setRows((rows) =>
                      rows.filter((item) => item.id !== row.id),
                    );
                })
              }
            >
              {t[6]}
            </button>
          </li>
        ))}
      </ul>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
