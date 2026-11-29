import { useState } from "react";
import type { Locale } from "../i18n";

const cases = {
  library: {
    clip: "410589",
    slug: "guardsman-171st-perform-generator-maintenance",
    image: "electrical-test-tools.png",
    credit: "Cheri Micale · 171st Air Refueling Wing",
    copy: {
      en: [
        "Match an equipment record to a real device",
        "Watch technicians inspect generator equipment",
        "Find a motor in the Equipment Library, inspect its rating and source, then add it to a reference project and compare the imported load data.",
      ],
      de: [
        "Einen Bibliothekseintrag einem realen Gerät zuordnen",
        "Generatorprüfung durch Techniker ansehen",
        "Suchen Sie einen Motor in der Bibliothek. Prüfen Sie Nennwert und Quelle und vergleichen Sie nach dem Hinzufügen die übernommenen Lastdaten.",
      ],
      yo: [
        "Fi àkọsílẹ̀ ohun èlò wé ẹ̀rọ gidi",
        "Wo bí àwọn onímọ̀ ṣe ń yẹ generator wò",
        "Wá mọ́tò nínú àkójọ ohun èlò. Ṣàyẹ̀wò iye àti orísun rẹ̀, fi kún iṣẹ́ àpẹẹrẹ, kí o sì wé dátà tí wọ́n gbé wọlé.",
      ],
      pcm: [
        "Match equipment record with real device",
        "Watch technicians check generator equipment",
        "Find motor for Equipment Library. Check di rating and source, add am to reference project and compare di load data wey enter.",
      ],
    },
    action: {
      en: "Go to the equipment library",
      de: "Zur Gerätebibliothek",
      yo: "Lọ sí àkójọ ohun èlò",
      pcm: "Open di equipment library",
    },
  },
} satisfies Record<
  string,
  {
    clip: string;
    slug: string;
    image: string;
    credit: string;
    action?: Record<Locale, string>;
    copy: Record<Locale, [string, string, string]>;
  }
>;

export function EngineeringFieldGuide({
  route,
  locale,
}: {
  route: keyof typeof cases;
  locale: Locale;
}) {
  const [playing, setPlaying] = useState(false);
  const study = cases[route];
  const action = "action" in study ? study.action[locale] : undefined;
  const [title, video, exercise] = study.copy[locale];
  const embed = `https://www.dvidshub.net/video/embed/${study.clip}`;
  const source = `https://www.dvidshub.net/video/${study.clip}/${study.slug}`;
  return (
    <section
      className="panel panel-pad"
      aria-labelledby="engineering-field-guide"
    >
      <h3 id="engineering-field-guide">{title}</h3>
      <div className="pg-home-video">
        <div className="pg-home-video-frame">
          {playing ? (
            <iframe src={embed} title={video} allowFullScreen />
          ) : (
            <button
              className="pg-field-video-play"
              type="button"
              onClick={() => setPlaying(true)}
              style={{
                backgroundImage: `linear-gradient(transparent, #08111e), url("./assets/${study.image}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <span>{video}</span>
            </button>
          )}
        </div>
        <div>
          <p>{exercise}</p>
          <button
            className="button"
            type="button"
            onClick={() => {
              const calculator = document.getElementById(
                "engineering-calculator",
              );
              calculator?.focus({ preventScroll: true });
              calculator?.scrollIntoView({ block: "start" });
            }}
          >
            {action ??
              (locale === "de"
                ? "Zum Rechner"
                : locale === "yo"
                  ? "Lọ sí ìṣírò"
                  : locale === "pcm"
                    ? "Open di calculator"
                    : "Go to the calculator")}
          </button>
          <p>
            <a href={source} target="_blank" rel="noreferrer">
              {study.credit}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
