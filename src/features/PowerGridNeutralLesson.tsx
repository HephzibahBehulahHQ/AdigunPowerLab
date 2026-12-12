import { useRef, useState } from "react";
import { translate, type Locale } from "../i18n";
import {
  calculateNeutralLesson,
  neutralLessonReport,
  NEUTRAL_LESSON_ANGLES,
  type NeutralLessonCurrents,
} from "../engine/powergridNeutralLesson";
import { downloadFile } from "../import-export/files";
const copy = {
  en: [
    "Three-phase neutral experiment",
    "Balance three phase-to-neutral resistive loads, then change one phase. These fundamental RMS currents are 120° apart at unity power factor. The neutral is fixed; harmonics and floating-neutral voltages are excluded.",
    "Balanced loads",
    "Unequal loads",
    "One phase only",
    "current (A)",
    "Neutral current",
    "Sum of magnitudes — not the neutral",
    "Enter 0 to 100 A for each phase.",
    "Current phasors: neutral returns opposite the phase-vector sum",
    "The arrows show current phasors, not physical wire positions. Equal 10 A phase currents cancel in the neutral; their scalar sum is 30 A.",
    "Predict: with three equal 10 A currents 120° apart, what is the neutral current?",
    "Correct: the three vectors cancel. The scalar sum is not the neutral current.",
    "Try again: use the angles as well as the current magnitudes.",
    "Export neutral experiment JSON",
    "This teaching experiment leaves the transmission worksheet and customer project unchanged.",
  ],
  de: [
    "Drehstrom-Neutralleiterexperiment",
    "Gleichen Sie drei ohmsche Außenleiter-Neutralleiter-Lasten ab und ändern Sie eine Phase. Die Grundschwingungs-Effektivströme sind bei Leistungsfaktor 1 um 120° versetzt. Der Neutralpunkt ist fest; Oberschwingungen und Spannungen bei unterbrochenem Neutralleiter sind nicht enthalten.",
    "Gleiche Lasten",
    "Ungleiche Lasten",
    "Nur eine Phase",
    "Strom (A)",
    "Neutralleiterstrom",
    "Summe der Beträge — nicht der Neutralleiterstrom",
    "Geben Sie je Phase 0 bis 100 A ein.",
    "Stromzeiger: Neutralstrom entgegengesetzt zur Summe der Phasenzeiger",
    "Die Pfeile zeigen Stromzeiger, keine Leitungspositionen. Gleiche Phasenströme von 10 A heben sich im Neutralleiter auf; die Summe ihrer Beträge ist 30 A.",
    "Vorhersage: Wie groß ist der Neutralleiterstrom bei drei gleichen, um 120° versetzten Strömen von 10 A?",
    "Richtig: Die drei Zeiger heben sich auf. Die Betragssumme ist nicht der Neutralleiterstrom.",
    "Noch einmal: Berücksichtigen Sie auch die Phasenwinkel.",
    "Neutralleiterexperiment als JSON exportieren",
    "Dieses Lernexperiment verändert weder das Übertragungsarbeitsblatt noch das Kundenprojekt.",
  ],
  yo: [
    "Ìdánwò neutral ìpele mẹ́ta",
    "Ṣe ẹrù resistive láti ìpele sí neutral mẹ́ta dọ́gba, kí o yí ìpele kan padà. Ìṣàn RMS fundamental wọ̀nyí yà sí 120° ní power factor 1. Neutral dúró ṣinṣin; harmonics àti foliteji floating-neutral kò sí nínú àpẹẹrẹ.",
    "Ẹrù dọ́gba",
    "Ẹrù tí kò dọ́gba",
    "Ìpele kan nìkan",
    "ìṣàn (A)",
    "Ìṣàn neutral",
    "Àpapọ̀ ìwọ̀n — kì í ṣe ìṣàn neutral",
    "Tẹ 0 sí 100 A fún ìpele kọ̀ọ̀kan.",
    "Phasor ìṣàn: neutral padà ní òdìkejì àpapọ̀ vector ìpele",
    "Àwọn ọfà jẹ́ phasor ìṣàn, kì í ṣe ibi okùn wà. Ìṣàn 10 A tó dọ́gba fagilé ara wọn ní neutral; àpapọ̀ ìwọ̀n wọn jẹ́ 30 A.",
    "Sọtẹ́lẹ̀: bí ìṣàn 10 A mẹ́ta bá dọ́gba tí wọ́n sì yà sí 120°, kí ni ìṣàn neutral?",
    "Ó tọ́: àwọn vector mẹ́ta fagilé ara wọn. Àpapọ̀ ìwọ̀n kì í ṣe ìṣàn neutral.",
    "Tún gbìyànjú: lo igun pẹ̀lú ìwọ̀n ìṣàn.",
    "Gba JSON ìdánwò neutral",
    "Ìdánwò ẹ̀kọ́ yìí kò yí worksheet transmission tàbí iṣẹ́ oníbàárà padà.",
  ],
  pcm: [
    "Three-phase neutral experiment",
    "Balance three resistive phase-to-neutral loads, then change one phase. Di fundamental RMS currents dey 120° apart for power factor 1. Neutral dey fixed; harmonics and floating-neutral voltage no dey inside dis model.",
    "Balanced loads",
    "Unequal loads",
    "One phase only",
    "current (A)",
    "Neutral current",
    "Sum of magnitudes — no be neutral current",
    "Enter 0 to 100 A for each phase.",
    "Current phasors: neutral returns opposite di phase-vector sum",
    "Di arrows show current phasors, no be where wire dey. Equal 10 A phase currents cancel for neutral; their scalar sum na 30 A.",
    "Predict: if three equal 10 A currents dey 120° apart, wetin be neutral current?",
    "Correct: di three vectors cancel. Scalar sum no be neutral current.",
    "Try again: use di angles plus di current magnitudes.",
    "Download neutral experiment JSON",
    "Dis learning experiment no change transmission worksheet or customer project.",
  ],
} satisfies Record<Locale, readonly string[]>;
const presets = [
  ["10", "10", "10"],
  ["10", "5", "0"],
  ["10", "0", "0"],
] as const;
export function PowerGridNeutralLesson({
  locale,
  compact = false,
}: {
  locale: Locale;
  compact?: boolean;
}) {
  const help = useRef<HTMLDialogElement>(null);
  const text = copy[locale];
  const [raw, setRaw] = useState<readonly string[]>(presets[0]);
  const [answer, setAnswer] = useState<number | null>(null);
  const currents = raw.map((value) =>
    value.trim() === "" ? NaN : Number(value),
  ) as unknown as NeutralLessonCurrents;
  let reading: ReturnType<typeof calculateNeutralLesson> | null = null;
  try {
    reading = calculateNeutralLesson(currents);
  } catch {
    /* Invalid entries keep results unavailable. */
  }
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const scale = reading ? 80 / Math.max(1, ...currents, reading.neutralA) : 1;
  return (
    <section
      className={`panel panel-pad pg-panel${compact ? " pg-neutral-compact" : ""}`}
      aria-labelledby="pg-neutral-title"
    >
      <h3 id="pg-neutral-title">{text[0]}</h3>
      {!compact && <p>{text[1]}</p>}
      <div className="actions">
        {presets.map((preset, index) => (
          <button
            className="button"
            type="button"
            key={index}
            onClick={() => setRaw(preset)}
          >
            {text[index + 2]}
          </button>
        ))}
      </div>
      <div className="pg-field-grid">
        {raw.map((value, index) => (
          <label className="pg-field" key={index}>
            <span>
              L{index + 1} {text[5]}
            </span>
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              value={value}
              onChange={(event) =>
                setRaw(
                  raw.map((old, i) =>
                    i === index ? event.currentTarget.value : old,
                  ),
                )
              }
            />
          </label>
        ))}
      </div>
      {reading ? (
        <>
          <svg
            viewBox="0 0 280 230"
            role="img"
            aria-label={text[9]}
            style={{
              width: "100%",
              maxWidth: 420,
              display: "block",
              margin: "auto",
            }}
          >
            <line
              x1="20"
              y1="110"
              x2="260"
              y2="110"
              stroke="var(--border-light)"
            />
            <line
              x1="140"
              y1="10"
              x2="140"
              y2="210"
              stroke="var(--border-light)"
            />
            {currents.map((current, index) => {
              const angle = (NEUTRAL_LESSON_ANGLES[index] * Math.PI) / 180;
              const x = 140 + scale * current * Math.cos(angle),
                y = 110 - scale * current * Math.sin(angle);
              const color = ["var(--cyan)", "var(--violet)", "var(--gold)"][
                index
              ];
              return (
                <g key={index} style={{ color }}>
                  <line
                    x1="140"
                    y1="110"
                    x2={x}
                    y2={y}
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <circle cx={x} cy={y} r="3" fill="currentColor" />
                  <text
                    x={x + [7, -18, -18][index]}
                    y={y + [-5, 15, -8][index]}
                    fill="currentColor"
                  >
                    L{index + 1}
                  </text>
                </g>
              );
            })}
            <line
              x1="140"
              y1="110"
              x2={140 - scale * reading.realA}
              y2={110 + scale * reading.imaginaryA}
              stroke="var(--green)"
              strokeWidth="3"
              strokeDasharray="5 3"
            />
            <text
              x={145 - scale * reading.realA}
              y={125 + scale * reading.imaginaryA}
              fill="var(--green)"
            >
              N
            </text>
          </svg>
          <dl className="pg-foundation-readings" aria-live="polite">
            <div>
              <dt>{text[6]}</dt>
              <dd data-neutral-result="neutral">
                {number.format(reading.neutralA)} A
              </dd>
            </div>
            <div>
              <dt>{text[7]}</dt>
              <dd data-neutral-result="sum">
                {number.format(reading.sumMagnitudesA)} A
              </dd>
            </div>
          </dl>
          {!compact && <p>{text[10]}</p>}
          <p className="pg-neutral-formula">
            <code>IN = |IL1 + IL2 + IL3| · 0°, −120°, +120°</code>
          </p>
          <button
            className="button"
            type="button"
            onClick={() =>
              downloadFile(
                "powergrid-three-phase-neutral.json",
                JSON.stringify(neutralLessonReport(currents), null, 2),
                "application/json",
              )
            }
          >
            {text[14]}
          </button>
        </>
      ) : (
        <p className="pg-errors" role="status">
          {text[8]}
        </p>
      )}
      {compact && (
        <button
          className="button neutral-help"
          aria-label={text[0]}
          title={text[0]}
          onClick={() => help.current?.showModal()}
        >
          ?
        </button>
      )}
      {compact && (
        <dialog ref={help} className="neutral-help-dialog" aria-label={text[0]}>
          <button
            className="button"
            onClick={() => help.current?.close()}
            aria-label={translate("Close", locale)}
          >
            ×
          </button>
          <h3>{text[0]}</h3>
          <p>{text[1]}</p>
          <p>{text[10]}</p>
          <p>{text[15]}</p>
        </dialog>
      )}
      {!compact && (
        <>
          <p>{text[11]}</p>
          <div className="actions">
            {[0, 30].map((value) => (
              <button
                className="button"
                type="button"
                aria-pressed={answer === value}
                onClick={() => setAnswer(value)}
                key={value}
              >
                {value} A
              </button>
            ))}
          </div>
          {answer !== null && (
            <p role="status">{text[answer === 0 ? 12 : 13]}</p>
          )}
          <p className="muted">{text[15]}</p>
        </>
      )}
    </section>
  );
}
