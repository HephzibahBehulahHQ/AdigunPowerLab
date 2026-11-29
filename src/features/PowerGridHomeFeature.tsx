import type { Locale } from "../i18n";

type Copy = {
  title: string;
  transmission: string;
  feeder: string;
  photos: string;
  walkthrough: string;
  exercise: string;
  video: string;
  play: string;
  producer: string;
  videoNote: string;
  sources: string;
};

const copy: Record<Locale, Copy> = {
  en: {
    title: "Power systems, from station to socket",
    transmission: "Open POWERGRID LAB",
    feeder: "Feeder voltage drop",
    photos: "Inside real power facilities",
    walkthrough: "Source-to-socket walkthrough",
    exercise:
      "In POWERGRID LAB, compare 132 kV and 330 kV at 100 MW. Read the line current and power loss at each voltage.",
    video: "Powerhouse and river context",
    play: "Watch on DVIDS",
    producer: "U.S. Army Corps of Engineers · DVIDS",
    videoNote:
      "This time lapse shows the Garrison Dam powerhouse and Missouri River. It does not show turbine internals or measured generation.",
    sources: "Open source record",
  },
  de: {
    title: "Energieversorgung vom Kraftwerk bis zur Steckdose",
    transmission: "POWERGRID LAB öffnen",
    feeder: "Spannungsfall im Abzweig",
    photos: "Einblick in reale Energieanlagen",
    walkthrough: "Vom Kraftwerk bis zur Steckdose im Video",
    exercise:
      "Vergleichen Sie im POWERGRID LAB 132 kV und 330 kV bei 100 MW. Lesen Sie Leitungsstrom und Verlustleistung für beide Spannungen ab.",
    video: "Kraftwerk und Fluss",
    play: "Auf DVIDS ansehen",
    producer: "U.S. Army Corps of Engineers · DVIDS",
    videoNote:
      "Der Zeitraffer zeigt das Kraftwerk am Garrison Dam und den Missouri. Er zeigt weder das Turbineninnere noch gemessene Erzeugung.",
    sources: "Quelldatensatz öffnen",
  },
  yo: {
    title: "Láti ibùdó agbára dé ilé oníbàárà",
    transmission: "Ṣí POWERGRID LAB",
    feeder: "Voltage drop feeder",
    photos: "Wo inú àwọn ibùdó agbára gidi",
    walkthrough: "Fídíò láti ibùdó agbára dé ilé",
    exercise:
      "Nínú POWERGRID LAB, fi 132 kV wé 330 kV ní 100 MW. Ka current àti power loss fún voltage méjèèjì.",
    video: "Àwòrán powerhouse àti odò",
    play: "Wo fídíò lórí DVIDS",
    producer: "U.S. Army Corps of Engineers · DVIDS",
    videoNote:
      "Time-lapse yìí fi powerhouse Garrison Dam àti Odò Missouri hàn. Kò fi turbine inú hàn tàbí generation measurement.",
    sources: "Ṣí àkọsílẹ̀ orísun",
  },
  pcm: {
    title: "From power station reach the socket",
    transmission: "Open POWERGRID LAB",
    feeder: "Feeder voltage drop",
    photos: "Inside real power facilities",
    walkthrough: "Video from power station reach socket",
    exercise:
      "For POWERGRID LAB, compare 132 kV and 330 kV at 100 MW. Read line current and power loss for each voltage.",
    video: "Powerhouse and river context",
    play: "Watch for DVIDS",
    producer: "U.S. Army Corps of Engineers · DVIDS",
    videoNote:
      "This time lapse shows Garrison Dam powerhouse and Missouri River. E no show turbine inside or measured generation.",
    sources: "Open source record",
  },
};

const photos = [
  {
    image: "./assets/powergrid/field-photos/hydro-generator.jpg",
    title: {
      en: "Bonneville powerhouse generator",
      de: "Generator im Kraftwerk Bonneville",
      yo: "Generator ilé agbára Bonneville",
      pcm: "Bonneville powerhouse generator",
    },
    alt: {
      en: "Top of a vertical hydroelectric generating unit inside Bonneville Lock and Dam powerhouse.",
      de: "Oberseite einer vertikalen Wasserkraftmaschine im Krafthaus von Bonneville Lock and Dam.",
      yo: "Òkè generator hydroelectric inaro nínú powerhouse Bonneville Lock and Dam.",
      pcm: "Top of one vertical hydroelectric unit inside Bonneville Lock and Dam powerhouse.",
    },
    credit:
      "John Leonard · U.S. Army Corps of Engineers, Northwestern Division",
    source:
      "https://www.dvidshub.net/image/7443974/generator-bonneville-lock-and-dam",
  },
  {
    image: "./assets/powergrid/field-photos/substation-switchyard.jpg",
    title: {
      en: "Al Ameen 400 kV substation",
      de: "Umspannwerk Al Ameen mit 400 kV",
      yo: "Substation Al Ameen 400 kV",
      pcm: "Al Ameen 400 kV substation",
    },
    alt: {
      en: "High-voltage gas-insulated substation bays with tall insulated bushings and metal bus connections.",
      de: "Felder eines gasisolierten Hochspannungs-Umspannwerks mit hohen Durchführungen und metallischen Sammelschienen.",
      yo: "Àwọn bay substation high-voltage pẹ̀lú bushing gíga àti bus connection irin.",
      pcm: "High-voltage substation bays with insulated bushings and metal bus connections.",
    },
    credit: "U.S. Army courtesy photo · DVIDS",
    source:
      "https://www.dvidshub.net/image/6274/al-ameen-substation-400-kilovolt-gas-insulated-system",
  },
  {
    image: "./assets/powergrid/field-photos/distribution-pole-transformer.jpg",
    title: {
      en: "Pole-mounted distribution transformer",
      de: "Masttransformator der Ortsnetzverteilung",
      yo: "Distribution transformer lórí pópó",
      pcm: "Pole-mounted distribution transformer",
    },
    alt: {
      en: "Pole-mounted transformer and distribution conductors delivering utility power at a consumer connection.",
      de: "Masttransformator und Verteilungsleiter an einem Netzanschluss für Verbraucher.",
      yo: "Transformer lórí pópó àti àwọn waya distribution tó ń pèsè agbára sí oníbàárà.",
      pcm: "Pole transformer and distribution conductors at a consumer service connection.",
    },
    credit: "U.S. Army Corps of Engineers · DVIDS",
    source: "https://www.dvidshub.net/image/1811/electrical-line",
  },
] as const;

const videoSource =
  "https://www.dvidshub.net/video/1014627/garrison-dam-powerhouse-time-lapse";

export function PowerGridHomeFeature({
  locale,
  onRoute,
}: {
  locale: Locale;
  onRoute: (route: string) => void;
}) {
  const text = copy[locale];

  return (
    <section
      className="pg-home-feature"
      aria-labelledby="pg-home-feature-title"
    >
      <header className="pg-home-feature-heading">
        <div>
          <h3 id="pg-home-feature-title">{text.title}</h3>
        </div>
        <div className="pg-home-actions">
          <button
            className="button primary"
            type="button"
            onClick={() => onRoute("powergrid")}
          >
            {text.transmission}
          </button>
          <button
            className="button"
            type="button"
            onClick={() => onRoute("cables")}
          >
            {text.feeder}
          </button>
        </div>
      </header>

      <h4>{text.photos}</h4>
      <div className="pg-home-photo-grid">
        {photos.map((photo) => (
          <article className="pg-home-photo" key={photo.image}>
            <a href={photo.source} target="_blank" rel="noreferrer">
              <img
                src={photo.image}
                alt={photo.alt[locale]}
                loading="lazy"
                decoding="async"
              />
            </a>
            <div>
              <h5>{photo.title[locale]}</h5>
              <p>{photo.credit}</p>
              <a href={photo.source} target="_blank" rel="noreferrer">
                {text.sources}
              </a>
            </div>
          </article>
        ))}
      </div>

      <article className="pg-home-walkthrough">
        <h4 id="pg-home-walkthrough-title">{text.walkthrough}</h4>
        <video
          aria-labelledby="pg-home-walkthrough-title"
          controls
          playsInline
          preload="metadata"
          poster={photos[0].image}
          src="./assets/powergrid/source-to-socket.webm"
        />
        <p>{text.exercise}</p>
      </article>

      <article>
        <div>
          <h4>{text.video}</h4>
          <p>{text.videoNote}</p>
          <p>{text.producer}</p>
          <a
            className="button"
            href={videoSource}
            target="_blank"
            rel="noreferrer"
          >
            {text.play}
          </a>
        </div>
      </article>
    </section>
  );
}
