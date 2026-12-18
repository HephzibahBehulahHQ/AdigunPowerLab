import type { Locale } from "../i18n";

// Product-local documentary backgrounds; not readings or native model output.
export const powerFilmScenes = [
  {
    id: "hydro-generation",
    base: "./assets/cinema/power-generation-niagara",
    creator: "CityXcape",
    source:
      "https://www.pexels.com/video/footage-of-robert-moses-niagara-power-plant-6419222/",
    license: "https://www.pexels.com/license/",
    title: {
      en: "Hydroelectric generation",
      de: "Wasserkrafterzeugung",
      yo: "Ìṣẹ̀dá iná láti agbára omi",
      pcm: "Hydro power generation",
    } satisfies Record<Locale, string>,
  },
  {
    id: "substation-transmission",
    base: "./assets/cinema/power-transmission-substation",
    creator: "Thanh Văn",
    source:
      "https://www.pexels.com/video/aerial-view-on-power-station-10416553/",
    license: "https://www.pexels.com/license/",
    title: {
      en: "Substation and transmission",
      de: "Umspannwerk und Stromübertragung",
      yo: "Substation àti gbígbé iná mọ̀nàmọ́ná",
      pcm: "Substation and power lines",
    } satisfies Record<Locale, string>,
  },
] as const;

export const powerFilmNote = {
  en: "Documentary power-generation and transmission footage only; not live telemetry, measured operating conditions or output from this model. Silent 12-second excerpts, locally bundled in WebM and MP4 with source credits.",
  de: "Dokumentarische Aufnahmen von Stromerzeugung und Übertragung; keine Live-Telemetrie, gemessenen Betriebszustände oder Ergebnisse dieses Modells. Stumme 12-Sekunden-Ausschnitte, lokal in WebM und MP4 mit Quellenangaben gespeichert.",
  yo: "Fídíò ìṣẹ̀dá àti gbígbé iná nìkan; kì í ṣe ìwọn gidi tàbí àbájáde àwòṣe yìí. Àyọkà ìṣẹ́jú-àáyá 12 tí kò ní ohùn wà ní repo yìí ní WebM àti MP4, pẹ̀lú orísun.",
  pcm: "Na documentary video of power generation and transmission; no be live telemetry, measured operating state or result from dis model. Silent 12-second clips, WebM and MP4 plus credits dey inside dis repo.",
} satisfies Record<Locale, string>;

export const powerFilmLicenseLabel = {
  en: "Pexels licence and credits",
  de: "Pexels-Lizenz und Quellen",
  yo: "Ìwé àṣẹ Pexels àti orísun",
  pcm: "Pexels licence and credits",
} satisfies Record<Locale, string>;
