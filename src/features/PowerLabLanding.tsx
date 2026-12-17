import { useRef, type RefCallback } from "react";
import { CircleUserRound, Sun } from "lucide-react";
import { translate, type Locale } from "../i18n";
import { languages } from "../i18n";
import { PowerGridNeutralLesson } from "./PowerGridNeutralLesson";
const brands = [
  ["⚡", "Elektroniker"],
  ["📈", "Trading"],
  ["🤖", "AI"],
  ["✝️", "Evangelist"],
  ["🏛️", "Politics"],
] as const;
const links = [
  ["About", "https://hephzibahbehulah.com/about"],
  ["GitHub", "https://github.com/HephzibahBehulah"],
  ["Contact", "https://hephzibahbehulah.com/contact"],
  ["Website", "https://hephzibahbehulah.com/"],
  ["Facebook", "https://www.facebook.com/Hephzibahbehulah/"],
  ["X", "https://x.com/HephzibaBehulah"],
  ["Instagram", "https://www.instagram.com/hephzibahbehulah/"],
  ["TikTok", "https://www.tiktok.com/@hephzibahbhehulah"],
  ["LinkedIn", "https://www.linkedin.com/in/isaacoluwoleadigun/"],
] as const;
const copy = {
  en: {
    film: "Native Studio film (English captions) — download MP4",
    account: "Account",
    theme: "Change theme",
    title: "From power station to socket.",
    intro:
      "Make a prediction. Change one parameter. See what the electrical model calculates.",
    open: "Open Studio →",
    grid: "Open POWERGRID LAB →",
    preview: "Try a real three-phase experiment",
    studio: "Build a circuit",
    studioBody:
      "Use the single-line diagram and the same project behind your load schedules and results.",
    gridTitle: "Explore the grid",
    gridBody:
      "Follow generation, transformers, transmission and distribution. Compare voltage, current and loss in the grid models.",
    loads: "Plan the loads",
    loadsBody:
      "Build an equipment schedule, group circuits and inspect the assumptions behind the engineering estimate.",
    reports: "Explain the result",
    reportsBody:
      "Review issues and create the project reports from your own inputs.",
    language: "Language",
    about: "About",
    contact: "Contact",
    website: "Website",
    home: "Landing",
  },
  de: {
    film: "Studio-Film (englische Untertitel) — MP4 herunterladen",
    account: "Konto",
    theme: "Darstellung wechseln",
    title: "Vom Kraftwerk bis zur Steckdose.",
    intro:
      "Vorhersagen. Einen Wert ändern. Das Ergebnis des elektrischen Modells untersuchen.",
    open: "Studio öffnen →",
    grid: "POWERGRID LAB öffnen →",
    preview: "Ein echtes Drehstromexperiment ausprobieren",
    studio: "Einen Stromkreis aufbauen",
    studioBody:
      "Das Einliniendiagramm verwendet dasselbe Projekt wie Lastlisten und Ergebnisse.",
    gridTitle: "Das Netz erkunden",
    gridBody:
      "Erzeugung, Transformatoren, Übertragung und Verteilung verfolgen. Spannung, Strom und Verluste in den Netzmodellen vergleichen.",
    loads: "Lasten planen",
    loadsBody:
      "Gerätelisten und Stromkreise erstellen und die Annahmen der technischen Abschätzung prüfen.",
    reports: "Ergebnisse erklären",
    reportsBody:
      "Hinweise prüfen und Projektberichte aus den eigenen Eingaben erstellen.",
    language: "Sprache",
    about: "Über uns",
    contact: "Kontakt",
    website: "Website",
    home: "Startseite",
  },
  yo: {
    film: "Fíìmù Studio (àkọlé Gẹ̀ẹ́sì) — gba MP4",
    account: "Àkọọ́lẹ̀",
    theme: "Yí àwọ̀ ojú òpó padà",
    title: "Láti ibùdó agbára dé ilé.",
    intro:
      "Sọ àsọtẹ́lẹ̀. Yí iye kan padà. Wo ohun tí àwòṣe iná mọ̀nàmọ́ná ṣe iṣirò.",
    open: "Ṣí Studio →",
    grid: "Ṣí POWERGRID LAB →",
    preview: "Dán ìdánwò three-phase gidi wò",
    studio: "Kọ circuit kan",
    studioBody:
      "Lo àwòrán single-line pẹ̀lú iṣẹ́ kan náà fún àtòjọ ẹrù àti àbájáde.",
    gridTitle: "Ṣàwárí grid",
    gridBody:
      "Tẹ̀lé generation, transformer, transmission àti distribution. Fi foliteji, ìṣàn àti ìpàdánù agbára wé ara wọn nínú àwọn àwòṣe grid.",
    loads: "Ṣètò àwọn ẹrù",
    loadsBody:
      "Kọ àtòjọ ohun èlò, pín circuit sí ẹgbẹ́ kí o sì ṣàyẹ̀wò àwọn àfojúsùn iṣirò.",
    reports: "Ṣàlàyé àbájáde",
    reportsBody:
      "Ṣàyẹ̀wò àwọn ìṣòro, kí o sì ṣe ìròyìn iṣẹ́ láti inú àwọn iye tí o tẹ̀ wọlé.",
    language: "Èdè",
    about: "Nípa wa",
    contact: "Kàn sí wa",
    website: "Ojú òpó wẹ́ẹ̀bù",
    home: "Ojú ìbẹ̀rẹ̀",
  },
  pcm: {
    film: "Studio film (English captions) — download MP4",
    account: "Account",
    theme: "Change theme",
    title: "From power station reach socket.",
    intro:
      "Predict wetin go happen. Change one value. Check wetin the electrical model calculate.",
    open: "Open Studio →",
    grid: "Open POWERGRID LAB →",
    preview: "Try real three-phase experiment",
    studio: "Build one circuit",
    studioBody:
      "Use single-line diagram with the same project wey hold your load schedule and results.",
    gridTitle: "Explore the grid",
    gridBody:
      "Follow generation, transformers, transmission and distribution. Compare voltage, current and power loss for grid models.",
    loads: "Plan the loads",
    loadsBody:
      "Build equipment schedule, group circuits and check the assumptions behind the engineering estimate.",
    reports: "Explain the result",
    reportsBody: "Review issues and make project reports from your own inputs.",
    language: "Language",
    about: "About us",
    contact: "Contact",
    website: "Website",
    home: "Landing",
  },
} satisfies Record<Locale, Record<string, string>>;
export function PowerLabBrands() {
  return (
    <nav
      className="powerlab-company-brands"
      aria-label="Hephzibah Behulah brands"
    >
      {brands.map(([icon, name]) => (
        <a
          key={name}
          href={`https://hephzibahbehulah.com/brands/${name.toLowerCase()}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={name}
          title={name}
        >
          <span aria-hidden="true">{icon}</span>
          <span className="company-brand-name">{name}</span>
        </a>
      ))}
    </nav>
  );
}
export function PowerLabCompanyLinks({ locale }: { locale: Locale }) {
  const c = copy[locale];
  return (
    <nav
      className="powerlab-company-links"
      aria-label="Hephzibah Behulah links"
    >
      {links.map(([name, href]) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer">
          {name === "About"
            ? c.about
            : name === "Contact"
              ? c.contact
              : name === "Website"
                ? c.website
                : name}
        </a>
      ))}
    </nav>
  );
}
export function PowerLabLegacyLanding({
  locale,
  onLocale,
  onTheme,
  onOpenGrid,
  accountLauncherRef,
}: {
  locale: Locale;
  onLocale: (locale: Locale) => void;
  onTheme: () => void;
  onOpenGrid: () => void;
  accountLauncherRef?: RefCallback<HTMLButtonElement>;
}) {
  const c = copy[locale];
  const paths = useRef<HTMLDialogElement>(null);
  const contacts = useRef<HTMLDialogElement>(null);
  return (
    <div className="powerlab-landing" lang={locale}>
      <header className="powerlab-landing-header">
        <div className="powerlab-company-identity">
          <a
            href="https://hephzibahbehulah.com/"
            aria-label="Hephzibah Behulah home"
          >
            <img
              src="./assets/corporate/hephzibah-behulah-official.jpg"
              alt="Hephzibah Behulah"
              width="80"
              height="30"
            />
          </a>
          <PowerLabBrands />
          <button
            type="button"
            className="icon-button"
            onClick={onTheme}
            aria-label={c.theme}
            title={c.theme}
          >
            <Sun size={18} />
          </button>
        </div>
        <select
          className="language-select"
          aria-label={c.language}
          value={locale}
          onChange={(event) => onLocale(event.target.value as Locale)}
        >
          {Object.entries(languages).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        {accountLauncherRef && (
          <button
            ref={accountLauncherRef}
            type="button"
            className="icon-button powerlab-account-launch"
            aria-label={c.account}
            title={c.account}
            aria-haspopup="dialog"
          >
            <CircleUserRound size={18} aria-hidden="true" />
            <span>{c.account}</span>
          </button>
        )}
        <button
          type="button"
          className="button landing-grid-entry"
          aria-label="POWERGRID LAB"
          onClick={onOpenGrid}
        >
          POWERGRID LAB
        </button>
        <a className="button primary powerlab-open-studio" href="#/diagram">
          {c.open}
        </a>
      </header>
      <main>
        <section className="powerlab-landing-hero">
          <div>
            <p className="powerlab-product-name">
              AdigunPowerLab · HB Elektroniker
            </p>
            <h1>{c.title}</h1>
            <p>{c.intro}</p>
            <div className="powerlab-landing-actions">
              <a className="button primary" href="#POWERGRID">
                {c.grid}
              </a>
              <a className="button" href="#/diagram">
                {c.studio}
              </a>
            </div>
            <div className="powerlab-flow" aria-hidden="true">
              <span>⚡</span>
              <i>→</i>
              <span>⏣</span>
              <i>→</i>
              <span>⌁</span>
              <i>→</i>
              <span>⌂</span>
            </div>
          </div>
          <div className="powerlab-landing-preview">
            <h2>{c.preview}</h2>
            <PowerGridNeutralLesson locale={locale} compact />
          </div>
        </section>
        <dialog
          ref={paths}
          className="powerlab-path-dialog"
          aria-label={c.film}
        >
          <button
            className="button"
            aria-label={translate("Close", locale)}
            onClick={() => paths.current?.close()}
          >
            ×
          </button>
          <video
            aria-label={c.film}
            controls
            preload="none"
            poster="./media/powerlab-native-studio-poster.png"
            style={{ width: "100%", display: "block", marginTop: 12 }}
          >
            <source src="./media/powerlab-native-studio.mp4" type="video/mp4" />
            <track
              default
              kind="captions"
              src="./media/powerlab-native-studio.vtt"
              srcLang="en"
              label="English"
            />
          </video>
          <a href="./media/powerlab-native-studio.mp4" download>
            {c.film}
          </a>
          <section className="powerlab-landing-paths">
            {[
              ["#POWERGRID", c.gridTitle, c.gridBody],
              ["#/diagram", c.studio, c.studioBody],
              ["#/loads", c.loads, c.loadsBody],
              ["#/reports", c.reports, c.reportsBody],
            ].map(([href, title, body]) => (
              <a key={href} href={href}>
                <h2>
                  {title} <span aria-hidden="true">↗</span>
                </h2>
                <p>{body}</p>
              </a>
            ))}
          </section>
        </dialog>
      </main>
      <footer className="powerlab-landing-footer">
        <span>HB · Elektroniker · AdigunPowerLab</span>
        <button className="button" onClick={() => paths.current?.showModal()}>
          {c.gridTitle} · {c.loads}
        </button>
        <button
          className="button"
          onClick={() => contacts.current?.showModal()}
        >
          {c.contact} / Social
        </button>
        <dialog
          ref={contacts}
          className="powerlab-contact-dialog"
          aria-label={c.contact}
        >
          <button
            className="button"
            aria-label={translate("Close", locale)}
            onClick={() => contacts.current?.close()}
          >
            ×
          </button>
          <PowerLabCompanyLinks locale={locale} />
        </dialog>
      </footer>
    </div>
  );
}

export { PowerLabCinema as PowerLabLanding } from "./PowerLabCinema";
