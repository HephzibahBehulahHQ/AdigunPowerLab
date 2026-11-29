import { useState } from "react";
import type { Locale } from "../i18n";

const cases = {
  reference: {
    clip: "hxQqrNV8l3c",
    slug: "",
    youtube: true,
    image: "hydro-powerhouse-generator.png",
    credit: "The Engineering Mindset",
    copy: {
      en: [
        "Use the three-phase power equation",
        "Watch how three-phase power works",
        "Use the balanced three-phase equation to predict line current for 12 kW at 400 V line-to-line and power factor 1. Check your result with Three-phase AC current in the toolbox.",
      ],
      de: [
        "Die Drehstromformel anwenden",
        "Funktionsweise von Drehstrom ansehen",
        "Berechnen Sie den Leiterstrom für 12 kW bei 400 V Leiterspannung und Leistungsfaktor 1. Prüfen Sie das Ergebnis im Drehstromrechner.",
      ],
      yo: [
        "Lo àgbékalẹ̀ agbára ìpele mẹ́ta",
        "Wo bí agbára ìpele mẹ́ta ṣe ń ṣiṣẹ́",
        "Ṣírò ìṣàn iná ìlà fún 12 kW, 400 V láàárín ìpele àti power factor 1. Ṣàyẹ̀wò èsì rẹ nínú ẹ̀rọ ìṣírò.",
      ],
      pcm: [
        "Use di three-phase power equation",
        "Watch how three-phase power dey work",
        "Predict line current for 12 kW, 400 V line-to-line and power factor 1. Check your answer with Three-phase AC current for di toolbox.",
      ],
    },
    action: {
      en: "Go to the equations",
      de: "Zu den Gleichungen",
      yo: "Lọ sí àwọn àgbékalẹ̀",
      pcm: "Open di equations",
    },
  },
  costs: {
    clip: "yHlhF0nEJ14",
    slug: "",
    youtube: true,
    image: "thermal-gas-powerhouse.png",
    credit: "Oncor",
    copy: {
      en: [
        "Separate demand charges from energy charges",
        "Watch a utility explain demand charges",
        "In a reference project, compare the estimate before and after changing the demand charge. Keep the energy price and load schedule fixed.",
      ],
      de: [
        "Leistungspreis und Arbeitspreis getrennt vergleichen",
        "Erklärung eines Netzbetreibers zum Leistungspreis ansehen",
        "Ändern Sie im Referenzprojekt den Leistungspreis und vergleichen Sie die Schätzung. Arbeitspreis und Lastplan bleiben gleich.",
      ],
      yo: [
        "Fi owó ìbéèrè agbára wé owó lílo iná",
        "Wo àlàyé ilé-iṣẹ́ iná nípa owó ìbéèrè",
        "Nínú iṣẹ́ àpẹẹrẹ, yí owó ìbéèrè padà kí o sì wé ìṣírò. Jẹ́ kí iye owó iná àti ètò ẹrù dúró.",
      ],
      pcm: [
        "Separate demand charge from energy charge",
        "Watch utility explain demand charge",
        "For reference project, compare di estimate before and after you change demand charge. Keep energy price and load schedule di same.",
      ],
    },
    action: {
      en: "Go to tariff settings",
      de: "Zu den Tarifeinstellungen",
      yo: "Lọ sí ètò owó iná",
      pcm: "Open tariff settings",
    },
  },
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
    youtube?: true;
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
  const embed =
    "youtube" in study
      ? `https://www.youtube-nocookie.com/embed/${study.clip}`
      : `https://www.dvidshub.net/video/embed/${study.clip}`;
  const source =
    "youtube" in study
      ? `https://www.youtube.com/watch?v=${study.clip}`
      : `https://www.dvidshub.net/video/${study.clip}/${study.slug}`;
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
