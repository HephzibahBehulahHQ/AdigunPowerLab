import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefCallback,
} from "react";
import {
  ArrowUpRight,
  Play,
  Pause,
  Settings2,
  Search,
  Info,
  X,
  BookOpen,
  Grid2X2,
  CircleUserRound,
  Sun,
  Film,
} from "lucide-react";
import { languages, type Locale } from "../i18n";
import { PowerLabBrands, PowerLabLegacyLanding } from "./PowerLabLanding";
import { PowerGridNeutralLesson } from "./PowerGridNeutralLesson";
import "./powerlab-cinema.css";
import {
  powerFilmScenes,
  powerFilmNote,
  powerFilmLicenseLabel,
} from "./powerlab-film-scenes";

const labels = {
  en: [
    "Open Studio",
    "Three-phase experiment",
    "Product film",
    "Search",
    "Background motion",
    "Explore workspaces",
    "Settings",
    "About and credits",
    "Close",
    "Account",
    "Language",
    "Change theme",
    "Find a workspace",
    "City film",
    "Native Studio film",
    "Background scene",
  ],
  de: [
    "Studio öffnen",
    "Drehstromexperiment",
    "Produktfilm",
    "Suche",
    "Hintergrundbewegung",
    "Arbeitsbereiche",
    "Einstellungen",
    "Über uns und Quellen",
    "Schließen",
    "Konto",
    "Sprache",
    "Darstellung wechseln",
    "Arbeitsbereich suchen",
    "Stadtfilm",
    "Nativer Studio-Film",
    "Hintergrundszene",
  ],
  yo: [
    "Ṣí Studio",
    "Ìdánwò ìpele mẹ́ta",
    "Fíìmù ọja",
    "Wá",
    "Ìṣípò abẹ́lẹ̀",
    "Ṣàwárí ibi iṣẹ́",
    "Ètò",
    "Nípa wa àti orísun",
    "Pa",
    "Àkọọ́lẹ̀",
    "Èdè",
    "Yí àwọ̀ padà",
    "Wá ibi iṣẹ́",
    "Fíìmù ìlú",
    "Fíìmù Studio gidi",
    "Àwòrán abẹ́lẹ̀",
  ],
  pcm: [
    "Open Studio",
    "Three-phase experiment",
    "Product film",
    "Search",
    "Background movement",
    "Explore workspace",
    "Settings",
    "About and credits",
    "Close",
    "Account",
    "Language",
    "Change theme",
    "Find workspace",
    "City film",
    "Native Studio film",
    "Background scene",
  ],
} satisfies Record<Locale, string[]>;
const sceneryNote = {
  en: "11.98-second excerpt resized to 1920×1080; audio excluded; local poster extracted. Background imagery is cinematic scenery, not an electrical model.",
  de: "11,98 Sekunden langer Ausschnitt, auf 1920×1080 skaliert; ohne Ton, lokales Vorschaubild. Der Film ist eine Filmszene, kein elektrisches Modell.",
  yo: "Àyọkà ìṣẹ́jú-àáyá 11.98 ní 1920×1080; a mú ohùn kúrò, a sì fa àwòrán ìṣáájú. Fíìmù abẹ́lẹ̀ jẹ́ àwòrán sinimá, kì í ṣe àwòṣe iná mọ̀nàmọ́ná.",
  pcm: "11.98-second excerpt resized to 1920×1080; no audio, local poster extracted. Background film na cinema scenery, no be electrical model.",
};
const paths = [
  [
    "#POWERGRID",
    ["POWERGRID LAB", "POWERGRID LAB", "POWERGRID LAB", "POWERGRID LAB"],
  ],
  [
    "#/diagram",
    [
      "Single-line Studio",
      "Einlinien-Studio",
      "Studio single-line",
      "Single-line Studio",
    ],
  ],
  ["#/loads", ["Load schedule", "Lastliste", "Àtòjọ ẹrù", "Load schedule"]],
  ["#/reports", ["Reports", "Berichte", "Ìròyìn", "Reports"]],
] as const;
const socials = [
  ["ⓘ", "About", "https://hephzibahbehulah.com/about"],
  ["GH", "GitHub", "https://github.com/HephzibahBehulahHQ"],
  ["@", "Contact", "https://hephzibahbehulah.com/contact"],
  ["⌂", "Website", "https://hephzibahbehulah.com/"],
  ["f", "Facebook", "https://www.facebook.com/Hephzibahbehulah/"],
  ["𝕏", "X", "https://x.com/HephzibaBehulah"],
  ["IG", "Instagram", "https://www.instagram.com/hephzibahbehulah/"],
  ["♪", "TikTok", "https://www.tiktok.com/@hephzibahbhehulah"],
  ["in", "LinkedIn", "https://www.linkedin.com/in/isaacoluwoleadigun/"],
] as const;
type Props = {
  locale: Locale;
  onLocale: (locale: Locale) => void;
  onTheme: () => void;
  onOpenGrid: () => void;
  accountLauncherRef?: RefCallback<HTMLButtonElement>;
};
export function PowerLabCinema(props: Props) {
  const { locale, onLocale, onTheme, accountLauncherRef } = props;
  const c = labels[locale],
    li = Object.keys(labels).indexOf(locale);
  const video = useRef<HTMLVideoElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState(1),
    [query, setQuery] = useState(""),
    [playing, setPlaying] = useState(false),
    [scene, setScene] = useState(() => {
      try {
        const saved = localStorage.getItem("powerlab-cinema-scene");
        return [
          "city",
          "native",
          ...powerFilmScenes.map((film) => film.id),
        ].includes(saved ?? "")
          ? saved!
          : "hydro-generation";
      } catch {
        return "hydro-generation";
      }
    });
  const native = scene === "native";
  const powerFilm = powerFilmScenes.find((film) => film.id === scene);
  useEffect(() => {
    const v = video.current;
    if (v && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      v.play().catch(() => {});
  }, [scene]);
  useEffect(() => {
    const close = () => dialog.current?.close();
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, []);
  function open(index: number) {
    setPanel(index);
    setQuery("");
    dialog.current?.showModal();
  }
  if (new URLSearchParams(location.search).get("cinema") === "0")
    return <PowerLabLegacyLanding {...props} />;
  const icon = (
    index: number,
    content: ReactNode,
    action = () => open(index),
  ) => (
    <button
      type="button"
      className="cinema-icon"
      aria-label={c[index]}
      title={c[index]}
      onClick={action}
    >
      {content}
    </button>
  );
  const workspaceLinks = paths
    .filter(([, names]) =>
      names[li].toLowerCase().includes(query.toLowerCase()),
    )
    .map(([href, names]) => (
      <a
        key={href}
        href={href}
        className="cinema-path"
        onClick={() => dialog.current?.close()}
      >
        {names[li]}
        <ArrowUpRight size={20} />
      </a>
    ));
  return (
    <div className="powerlab-cinema" lang={locale}>
      <video
        key={scene}
        ref={video}
        className="cinema-background"
        data-scene={scene}
        muted
        playsInline
        loop
        preload="metadata"
        poster={
          powerFilm
            ? `${powerFilm.base}.jpg`
            : native
              ? "./media/powerlab-native-studio-poster.png"
              : "./assets/cinema/chicago-aerial.jpg"
        }
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-label={powerFilm?.title[locale] ?? c[native ? 14 : 13]}
      >
        <source
          src={
            powerFilm
              ? `${powerFilm.base}.webm`
              : native
                ? "./media/powerlab-native-studio.webm"
                : "./assets/cinema/chicago-aerial.webm"
          }
          type="video/webm"
        />
        <source
          src={
            powerFilm
              ? `${powerFilm.base}.mp4`
              : native
                ? "./media/powerlab-native-studio.mp4"
                : "./assets/cinema/chicago-aerial.mp4"
          }
          type="video/mp4"
        />
      </video>
      <div className="cinema-shade" aria-hidden="true" />
      <header className="cinema-header">
        <a
          className="cinema-logo"
          href="https://hephzibahbehulah.com/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Hephzibah Behulah"
        >
          <img
            src="./assets/corporate/hephzibah-behulah-official.jpg"
            alt="Hephzibah Behulah"
          />
        </a>
        <PowerLabBrands />
        <a
          href="#/diagram"
          className="cinema-icon cinema-top-entry"
          aria-label={c[0]}
          title={c[0]}
        >
          <ArrowUpRight />
        </a>
      </header>
      <main className="cinema-centre">
        <h1>AdigunPowerLab</h1>
        <a
          href="#/diagram"
          className="cinema-icon cinema-enter"
          aria-label={c[0]}
          title={c[0]}
        >
          <ArrowUpRight />
        </a>
      </main>
      <nav className="cinema-dock" aria-label="AdigunPowerLab">
        {icon(1, <BookOpen />)}
        {icon(2, <Film />)}
        {icon(3, <Search />)}
        {icon(4, playing ? <Pause /> : <Play />, () => {
          const v = video.current;
          if (v?.paused) v.play().catch(() => {});
          else v?.pause();
        })}
        {icon(5, <Grid2X2 />)}
        {icon(6, <Settings2 />)}
        {icon(7, <Info />)}
      </nav>
      <footer className="cinema-footer">
        {socials.map(([symbol, name, href]) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={name}
            title={name}
          >
            {symbol}
          </a>
        ))}
      </footer>
      <dialog
        ref={dialog}
        className="cinema-dialog"
        aria-label={c[panel]}
        onClose={() => {
          dialog.current?.querySelectorAll("video").forEach((v) => v.pause());
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="cinema-dialog-top">
          <h2>{c[panel]}</h2>
          {icon(8, <X />, () => dialog.current?.close())}
        </div>
        {panel === 1 && <PowerGridNeutralLesson locale={locale} />}
        {panel === 2 && (
          <a href="./media/powerlab-native-studio.mp4" download>
            {c[2]} · MP4
          </a>
        )}
        {panel === 2 && (
          <video
            controls
            preload="none"
            poster="./media/powerlab-native-studio-poster.png"
            aria-label={c[2]}
          >
            <source
              src="./media/powerlab-native-studio.webm"
              type="video/webm"
            />
            <source src="./media/powerlab-native-studio.mp4" type="video/mp4" />
            <track
              default
              kind="captions"
              src="./media/powerlab-native-studio.vtt"
              srcLang="en"
              label="English"
            />
          </video>
        )}
        {panel === 3 && (
          <>
            <label>
              {c[12]}
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={c[12]}
              />
            </label>
            <div className="cinema-paths">{workspaceLinks}</div>
          </>
        )}
        {panel === 5 && <div className="cinema-paths">{workspaceLinks}</div>}
        {panel === 6 && (
          <div className="cinema-settings">
            <label>
              {c[10]}
              <select
                aria-label={c[10]}
                value={locale}
                onChange={(e) => onLocale(e.target.value as Locale)}
              >
                {Object.entries(languages).map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {c[15]}
              <select
                aria-label={c[15]}
                value={scene}
                onChange={(e) => {
                  const choice = e.target.value;
                  setScene(choice);
                  try {
                    localStorage.setItem("powerlab-cinema-scene", choice);
                  } catch {
                    /* Storage may be disabled; selection still works. */
                  }
                }}
              >
                <option value="city">{c[13]}</option>
                <option value="native">{c[14]}</option>
                {powerFilmScenes.map((film) => (
                  <option key={film.id} value={film.id}>
                    {film.title[locale]}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={onTheme}>
              <Sun />
              {c[11]}
            </button>
          </div>
        )}
        {accountLauncherRef && (
          <button
            ref={accountLauncherRef}
            hidden={panel !== 6}
            className="cinema-account"
            onClick={() => dialog.current?.close()}
            aria-label={c[9]}
          >
            <CircleUserRound />
            {c[9]}
          </button>
        )}
        {panel === 7 && (
          <>
            <p>AdigunPowerLab · Hephzibah Behulah · ⚡ Elektroniker</p>
            <p>
              <a
                href="./assets/cinema/credits.json"
                target="_blank"
                rel="noopener noreferrer"
              >
                Chicago aerial · Life with Neil · CC BY 3.0
              </a>
            </p>
            <p>
              <a
                href="https://commons.wikimedia.org/wiki/File:EVERY_ANGLE_OF_DOWNTOWN_CHICAGO_CAPTURED_BY_DRONE!.webm"
                target="_blank"
                rel="noopener noreferrer"
              >
                Film source
              </a>{" "}
              ·{" "}
              <a
                href="https://creativecommons.org/licenses/by/3.0/"
                target="_blank"
                rel="noopener noreferrer"
              >
                License
              </a>
            </p>
            <p>{sceneryNote[locale]}</p>
            <p>{powerFilmNote[locale]}</p>
            {powerFilmScenes.map((film) => (
              <p key={film.id}>
                <a href={film.source} target="_blank" rel="noopener noreferrer">
                  {film.title[locale]} · {film.creator}
                </a>
                {" · "}
                <a
                  href={film.license}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {powerFilmLicenseLabel[locale]}
                </a>
              </p>
            ))}
            <p>
              <a href="./assets/cinema/power-grid-films.json">
                {powerFilmLicenseLabel[locale]} · JSON
              </a>
            </p>
            <p>
              <a href="./assets/fonts/Rajdhani-OFL.txt">
                Rajdhani · SIL Open Font License
              </a>
            </p>
          </>
        )}
      </dialog>
    </div>
  );
}
