import type { Locale } from "../i18n";

const report = {
  en: [
    "Watch the report workflow",
    "Choose the report sections",
    "Freeze the report preview",
    "Review the frozen revision before exporting",
  ],
  de: [
    "Berichtsablauf ansehen",
    "Berichtsabschnitte auswählen",
    "Berichtsvorschau fixieren",
    "Fixierten Stand vor dem Export prüfen",
  ],
  yo: [
    "Wo bí a ṣe ń ṣe ìròyìn",
    "Yan àwọn abala ìròyìn",
    "Di àwòkọ ìròyìn mú",
    "Ṣàyẹ̀wò ẹ̀dà náà kí o tó gbé e jáde",
  ],
  pcm: [
    "Watch how to prepare report",
    "Choose di report sections",
    "Freeze di report preview",
    "Check di frozen revision before export",
  ],
} satisfies Record<Locale, readonly string[]>;

const backup = {
  en: [
    "Watch the workspace backup workflow",
    "Choose which projects to include",
    "Include saved revisions if needed",
    "Export and keep the backup file outside browser storage",
  ],
  de: [
    "Ablauf der Arbeitsbereichssicherung ansehen",
    "Projekte für die Sicherung auswählen",
    "Bei Bedarf gespeicherte Revisionen einschließen",
    "Sicherung exportieren und außerhalb des Browsers aufbewahren",
  ],
  yo: [
    "Wo bí a ṣe ń ṣe àfẹ́yinti ibi iṣẹ́",
    "Yan àwọn iṣẹ́ tí o fẹ́ kó sínú rẹ̀",
    "Fi àwọn ẹ̀dà tí a fipamọ́ kún un bí ó bá yẹ",
    "Gbé fáìlì àfẹ́yinti jáde kí o sì tọ́jú rẹ̀ níta browser",
  ],
  pcm: [
    "Watch how to make workspace backup",
    "Choose di projects wey go enter",
    "Include saved revisions if you need dem",
    "Export di backup file and keep am outside browser storage",
  ],
} satisfies Record<Locale, readonly string[]>;

const history = {
  en: [
    "Watch how to compare revisions",
    "Choose an earlier saved revision",
    "Review the changed inputs",
    "Select only the fields you want to restore",
  ],
  de: [
    "Vergleich gespeicherter Revisionen ansehen",
    "Frühere gespeicherte Revision auswählen",
    "Geänderte Eingaben prüfen",
    "Nur die gewünschten Felder zur Wiederherstellung auswählen",
  ],
  yo: [
    "Wo bí a ṣe ń fi àwọn ẹ̀dà wé ara wọn",
    "Yan ẹ̀dà àtijọ́ tí a fipamọ́",
    "Ṣàyẹ̀wò àwọn iye tó yí padà",
    "Yan àwọn iye tí o fẹ́ dá padà",
  ],
  pcm: [
    "Watch how to compare revisions",
    "Choose earlier saved revision",
    "Check di inputs wey change",
    "Choose only di fields wey you want restore",
  ],
} satisfies Record<Locale, readonly string[]>;

const help = {
  en: [
    "Watch how to find a guide",
    "Search for the task or tool you need",
    "Read the matching guide",
    "Open its workspace or calculator",
  ],
  de: [
    "Suche nach einem Leitfaden ansehen",
    "Nach Aufgabe oder Werkzeug suchen",
    "Passenden Leitfaden lesen",
    "Arbeitsbereich oder Rechner öffnen",
  ],
  yo: [
    "Wo bí a ṣe ń wá ìtọ́sọ́nà",
    "Wá iṣẹ́ tàbí irinṣẹ́ tí o nílò",
    "Ka ìtọ́sọ́nà tó bá mu",
    "Ṣí ibi iṣẹ́ tàbí ẹ̀rọ ìṣírò rẹ̀",
  ],
  pcm: [
    "Watch how to find guide",
    "Search for di task or tool wey you need",
    "Read di guide wey match",
    "Open di workspace or calculator",
  ],
} satisfies Record<Locale, readonly string[]>;

const loads = {
  en: [
    "Watch how energy duty changes a load schedule",
    "Add a 2.3 kW heater with 8 operating hours and full energy duty",
    "Change energy duty to 50%. Daily energy drops from 18.4 to 9.2 kWh",
    "Check that the on-state current stays at 10 A in the 230 V example",
  ],
  de: [
    "Auswirkung der Einschaltdauer auf die Lastliste ansehen",
    "Eine 2,3-kW-Heizung mit 8 Betriebsstunden und 100 % Einschaltdauer hinzufügen",
    "Die Einschaltdauer auf 50 % senken. Die Tagesenergie fällt von 18,4 auf 9,2 kWh",
    "Prüfen, dass der Strom im eingeschalteten Zustand im 230-V-Beispiel bei 10 A bleibt",
  ],
  yo: [
    "Wo bí energy duty ṣe ń yí àkójọ ẹrù padà",
    "Fi heater 2.3 kW kún un pẹ̀lú wákàtí 8 àti energy duty 100%",
    "Yí energy duty sí 50%. Agbára ojoojúmọ́ dín kù láti 18.4 sí 9.2 kWh",
    "Ṣàyẹ̀wò pé current nígbà tí heater bá ń ṣiṣẹ́ ṣì jẹ́ 10 A ní 230 V",
  ],
  pcm: [
    "Watch how energy duty change load schedule",
    "Add 2.3 kW heater with 8 operating hours and 100% energy duty",
    "Change energy duty to 50%. Daily energy drop from 18.4 to 9.2 kWh",
    "Check say current still be 10 A when di heater dey on for dis 230 V example",
  ],
} satisfies Record<Locale, readonly string[]>;

const boards = {
  en: [
    "Watch how to assign a load to a circuit",
    "Create a Workshop circuit on the main board",
    "In Unassigned, assign the 2.3 kW heater to Workshop",
    "Read the circuit phase and the calculated 10 A at 230 V",
  ],
  de: [
    "Zuordnung eines Verbrauchers zu einem Stromkreis ansehen",
    "Den Stromkreis Werkstatt im Hauptverteiler anlegen",
    "Die 2,3-kW-Heizung unter Nicht zugeordnet dem Stromkreis Werkstatt zuweisen",
    "Phase und berechnete 10 A bei 230 V ablesen",
  ],
  yo: [
    "Wo bí a ṣe ń so ẹrù mọ́ circuit",
    "Ṣẹ̀dá circuit Workshop lórí main board",
    "So heater 2.3 kW tí a kò tíì yàn mọ́ circuit Workshop",
    "Ka phase àti current 10 A tí a ṣírò ní 230 V",
  ],
  pcm: [
    "Watch how to assign load to circuit",
    "Create Workshop circuit for di main board",
    "For Unassigned, put di 2.3 kW heater for Workshop",
    "Read di circuit phase and di calculated 10 A for 230 V",
  ],
} satisfies Record<Locale, readonly string[]>;

const diagram = {
  en: [
    "Watch how to trace and export a single-line diagram",
    "Open the Workshop motor and lighting reference case",
    "In Single-Line Studio, choose Fit view and trace the board, circuits and loads",
    "Select Export SVG and open the downloaded drawing",
  ],
  de: [
    "Einliniendiagramm verfolgen und exportieren",
    "Den Referenzfall mit Werkstattmotor und Beleuchtung öffnen",
    "Im Einlinienstudio die Ansicht einpassen und Verteiler, Stromkreise und Verbraucher verfolgen",
    "SVG exportieren und die heruntergeladene Zeichnung öffnen",
  ],
  yo: [
    "Wo bí a ṣe ń tọ ipa single-line diagram àti bí a ṣe ń gbé e jáde",
    "Ṣí àpẹẹrẹ Workshop motor àti lighting",
    "Nínú Single-Line Studio, yan Fit view, kí o sì tọ ipa board, circuit àti ẹrù",
    "Yan Export SVG, kí o sì ṣí drawing tí o gbà",
  ],
  pcm: [
    "Watch how to trace and export single-line diagram",
    "Open di Workshop motor and lighting example",
    "For Single-Line Studio, choose Fit view and follow di board, circuits and loads",
    "Choose Export SVG and open di file wey download",
  ],
} satisfies Record<Locale, readonly string[]>;

const simulation = {
  en: [
    "Watch a one-day demand simulation",
    "Use the 2.3 kW heater with eight scheduled hours and full duty",
    "Run one calendar day and compare 2.3 kW peak demand with 18.4 kWh of energy",
    "Choose Export series to inspect the time intervals in a CSV",
  ],
  de: [
    "Lastsimulation für einen Tag ansehen",
    "Die 2,3-kW-Heizung für acht Stunden mit voller Einschaltdauer einplanen",
    "Einen Kalendertag berechnen und 2,3 kW Spitzenleistung mit 18,4 kWh Energie vergleichen",
    "Die Zeitreihe als CSV exportieren und die Intervalle prüfen",
  ],
  yo: [
    "Wo simulation demand fún ọjọ́ kan",
    "Lo heater 2.3 kW fún wákàtí mẹ́jọ pẹ̀lú duty 100%",
    "Ṣe simulation ọjọ́ kan, kí o sì wé peak demand 2.3 kW àti energy 18.4 kWh",
    "Yan Export series láti wo àkókò kọ̀ọ̀kan nínú CSV",
  ],
  pcm: [
    "Watch one-day demand simulation",
    "Use di 2.3 kW heater for eight hours with full duty",
    "Run one calendar day and compare 2.3 kW peak demand with 18.4 kWh energy",
    "Choose Export series to check di time intervals inside CSV",
  ],
} satisfies Record<Locale, readonly string[]>;

const cables = {
  en: [
    "Watch how return resistance changes DC voltage drop",
    "Open DC complete-loop voltage drop and load the worked example",
    "Keep current at 10 A and raise return resistance from 0.4 to 0.8 Ω",
    "Compare 8 to 12 V of drop and 80 to 120 W of conductor loss",
  ],
  de: [
    "Einfluss des Rückleiterwiderstands auf den Gleichspannungsfall ansehen",
    "Den Rechner für den Gleichspannungsfall im Stromkreis öffnen und das Beispiel laden",
    "Den Strom bei 10 A halten und den Rückleiterwiderstand von 0,4 auf 0,8 Ω erhöhen",
    "8 und 12 V Spannungsfall sowie 80 und 120 W Leitungsverlust vergleichen",
  ],
  yo: [
    "Wo bí return resistance ṣe yí DC voltage drop padà",
    "Ṣí DC complete-loop voltage drop kí o sì mú àpẹẹrẹ wọlé",
    "Fi current sí 10 A kí o sì gbé return resistance láti 0.4 sí 0.8 Ω",
    "Wé voltage drop 8 sí 12 V àti conductor loss 80 sí 120 W",
  ],
  pcm: [
    "Watch how return resistance change DC voltage drop",
    "Open DC complete-loop voltage drop and load di worked example",
    "Leave current for 10 A and raise return resistance from 0.4 to 0.8 Ω",
    "Compare drop from 8 to 12 V and conductor loss from 80 to 120 W",
  ],
} satisfies Record<Locale, readonly string[]>;

const motors = {
  en: [
    "Watch two motor start sequences",
    "Load the worked example in Motor start sequence",
    "Calculate with One start at a time, then calculate with Start together",
    "Compare maximum line current and the total start period",
  ],
  de: [
    "Zwei Motorstartfolgen ansehen",
    "Im Rechner für Motorstartfolgen das Beispiel laden",
    "Den nacheinander und den gleichzeitig ausgeführten Start berechnen",
    "Maximalen Leiterstrom und die gesamte Startdauer vergleichen",
  ],
  yo: [
    "Wo ọ̀nà méjì láti bẹ̀rẹ̀ mọ́tò",
    "Mú àpẹẹrẹ wọlé nínú Motor start sequence",
    "Ṣírò One start at a time, lẹ́yìn náà ṣírò Start together",
    "Wé current tó ga jù lọ àti gbogbo àkókò ìbẹ̀rẹ̀",
  ],
  pcm: [
    "Watch two ways to start motors",
    "Load di worked example for Motor start sequence",
    "Calculate One start at a time, then calculate Start together",
    "Compare highest line current and total start time",
  ],
} satisfies Record<Locale, readonly string[]>;

const quality = {
  en: [
    "Watch a power-factor correction comparison",
    "Load the 10 kW example in Power-factor correction",
    "Calculate at a target displacement power factor of 0.95, then repeat at 0.98",
    "Compare the required kvar and corrected line current",
  ],
  de: [
    "Blindleistungskompensation im Vergleich ansehen",
    "Das 10-kW-Beispiel im Kompensationsrechner laden",
    "Zuerst mit dem Verschiebungsfaktor 0,95 und dann mit 0,98 rechnen",
    "Benötigte kvar und Leiterstrom nach der Kompensation vergleichen",
  ],
  yo: [
    "Wo àfiwé power-factor correction",
    "Mú àpẹẹrẹ 10 kW wọlé nínú Power-factor correction",
    "Ṣírò pẹ̀lú displacement power factor 0.95, kí o sì tún ṣírò ní 0.98",
    "Wé kvar tí a nílò àti line current lẹ́yìn correction",
  ],
  pcm: [
    "Watch how power-factor correction compare",
    "Load di 10 kW example for Power-factor correction",
    "Calculate for displacement power factor 0.95, then try 0.98",
    "Compare di kvar wey e need and di corrected line current",
  ],
} satisfies Record<Locale, readonly string[]>;

const tools = {
  en: [
    "Watch how power factor changes current",
    "Search for T03 and load the single-phase worked example",
    "At 2.3 kW and 230 V, calculate with displacement power factors of 1 and 0.8",
    "Compare 10 A and 12.5 A at the same real power",
  ],
  de: [
    "Einfluss des Leistungsfaktors auf den Strom ansehen",
    "T03 suchen und das Einphasenbeispiel laden",
    "Bei 2,3 kW und 230 V mit Verschiebungsfaktoren von 1 und 0,8 rechnen",
    "10 A und 12,5 A bei gleicher Wirkleistung vergleichen",
  ],
  yo: [
    "Wo bí power factor ṣe yí current padà",
    "Wá T03 kí o sì mú àpẹẹrẹ single-phase wọlé",
    "Ní 2.3 kW àti 230 V, ṣe ìṣírò pẹ̀lú displacement power factor 1 àti 0.8",
    "Wé 10 A àti 12.5 A ní real power kan náà",
  ],
  pcm: [
    "Watch how power factor change current",
    "Find T03 and load di single-phase worked example",
    "For 2.3 kW and 230 V, calculate with displacement power factor 1 and 0.8",
    "Compare 10 A and 12.5 A for di same real power",
  ],
} satisfies Record<Locale, readonly string[]>;

const renewables = {
  en: [
    "Watch a solar and storage dispatch study",
    "Open the Solar · storage and backup reference case",
    "Run the simulation and check PV generation and energy balance",
    "Export the dispatch series to inspect the 15-minute intervals",
  ],
  de: [
    "Einsatz von Photovoltaik und Speicher ansehen",
    "Den Referenzfall mit Photovoltaik, Speicher und Ersatzversorgung öffnen",
    "Simulation starten und PV-Erzeugung und Energiebilanz prüfen",
    "Zeitreihe exportieren und die 15-Minuten-Intervalle prüfen",
  ],
  yo: [
    "Wo simulation fún solar àti storage",
    "Ṣí àpẹẹrẹ Solar · storage and backup",
    "Ṣe simulation kí o sì ṣàyẹ̀wò PV generation àti energy balance",
    "Gbé dispatch series jáde láti ṣàyẹ̀wò àkókò ìṣẹ́jú mẹ́ẹ̀ẹ́dógún",
  ],
  pcm: [
    "Watch solar and storage dispatch study",
    "Open di Solar · storage and backup example",
    "Run di simulation and check PV generation and energy balance",
    "Export di dispatch series to check di 15-minute intervals",
  ],
} satisfies Record<Locale, readonly string[]>;

const ev = {
  en: [
    "Watch how departure time affects charging",
    "Open the EV · deadline-aware charging reference case",
    "Change the planned departure from 07:00 the next day to 19:00 the same day",
    "Compare delivered and unmet energy at the same charging limits",
  ],
  de: [
    "Einfluss der Abfahrtszeit auf das Laden ansehen",
    "Den Referenzfall für zeitgebundenes Laden öffnen",
    "Die Abfahrt von 07:00 Uhr am Folgetag auf 19:00 Uhr am selben Tag vorziehen",
    "Gelieferte und fehlende Energie bei gleichen Leistungsgrenzen vergleichen",
  ],
  yo: [
    "Wo bí àkókò ìlọ ṣe ní ipa lórí charging",
    "Ṣí àpẹẹrẹ EV · deadline-aware charging",
    "Yí àkókò ìlọ láti 07:00 ọjọ́ kejì sí 19:00 ọjọ́ kan náà",
    "Wé energy tí ó dé àti èyí tí kò pé ní charging limit kan náà",
  ],
  pcm: [
    "Watch how departure time affect charging",
    "Open di EV · deadline-aware charging example",
    "Change departure from 07:00 next day to 19:00 di same day",
    "Compare energy wey enter and energy wey remain with di same charging limits",
  ],
} satisfies Record<Locale, readonly string[]>;

const scenarios = {
  en: [
    "Watch how to compare a scenario with its baseline",
    "Create a scenario from a 2.3 kW heater scheduled for eight hours",
    "In the scenario, change energy duty from 100% to 50%",
    "Compare 18.4 kWh at baseline with 9.2 kWh in the scenario",
  ],
  de: [
    "Szenario mit dem Ausgangsstand vergleichen",
    "Ein Szenario mit einer 2,3-kW-Heizung und acht Betriebsstunden erstellen",
    "Die Einschaltdauer im Szenario von 100 % auf 50 % ändern",
    "18,4 kWh im Ausgangsstand mit 9,2 kWh im Szenario vergleichen",
  ],
  yo: [
    "Wo bí a ṣe ń fi scenario wé baseline",
    "Ṣẹ̀dá scenario fún heater 2.3 kW tí a ṣètò fún wákàtí mẹ́jọ",
    "Yí energy duty láti 100% sí 50% nínú scenario",
    "Wé 18.4 kWh nínú baseline àti 9.2 kWh nínú scenario",
  ],
  pcm: [
    "Watch how to compare scenario with baseline",
    "Create scenario from 2.3 kW heater wey get eight operating hours",
    "Change energy duty from 100% to 50% for di scenario",
    "Compare 18.4 kWh for baseline with 9.2 kWh for di scenario",
  ],
} satisfies Record<Locale, readonly string[]>;

const costs = {
  en: [
    "Watch how a demand charge changes a cost estimate",
    "Use a 2.3 kW heater with eight operating hours and full duty",
    "At €0.30/kWh, compare demand charges of €0 and €10 per kW per month",
    "Compare the 30-day estimates while daily energy stays at 18.4 kWh",
  ],
  de: [
    "Auswirkung des Leistungspreises auf die Kostenschätzung ansehen",
    "Eine 2,3-kW-Heizung mit acht Betriebsstunden und voller Einschaltdauer verwenden",
    "Bei 0,30 €/kWh Leistungspreise von 0 und 10 € je kW und Monat vergleichen",
    "Die 30-Tage-Schätzungen bei unveränderter Tagesenergie von 18,4 kWh vergleichen",
  ],
  yo: [
    "Wo bí demand charge ṣe ń yí ìṣirò owó padà",
    "Lo heater 2.3 kW fún wákàtí mẹ́jọ pẹ̀lú duty 100%",
    "Ní €0.30/kWh, wé demand charge €0 àti €10 fún kW kan lóṣù",
    "Wé iye owó ọjọ́ 30 nígbà tí energy ojoojúmọ́ ṣì jẹ́ 18.4 kWh",
  ],
  pcm: [
    "Watch how demand charge change cost estimate",
    "Use 2.3 kW heater for eight hours with full duty",
    "For €0.30/kWh, compare demand charge of €0 and €10 for each kW a month",
    "Compare di 30-day estimates while daily energy remain 18.4 kWh",
  ],
} satisfies Record<Locale, readonly string[]>;

const billing = {
  en: [
    "Watch how to price and export a customer estimate",
    "Enter a line with quantity, unit price, discount and tax",
    "Review the calculated total before saving the draft",
    "Download the customer estimate as a PDF",
  ],
  de: [
    "Kundenangebot kalkulieren und exportieren",
    "Position mit Menge, Einzelpreis, Rabatt und Steuer eingeben",
    "Berechnete Summe prüfen und den Entwurf speichern",
    "Das Kundenangebot als PDF herunterladen",
  ],
  yo: [
    "Wo bí a ṣe ń ṣírò owó customer estimate àti bí a ṣe ń gbé e jáde",
    "Tẹ quantity, unit price, discount àti tax sí ìlà kan",
    "Ṣàyẹ̀wò iye owó kí o tó fi draft pamọ́",
    "Gba customer estimate sílẹ̀ gẹ́gẹ́ bí PDF",
  ],
  pcm: [
    "Watch how to price and export customer estimate",
    "Enter line with quantity, unit price, discount and tax",
    "Check di total before you save di draft",
    "Download di customer estimate as PDF",
  ],
} satisfies Record<Locale, readonly string[]>;

const reference = {
  en: [
    "Watch the three-phase current calculation",
    "Start with 12 kW, 400 V line-to-line and power factor 1",
    "Divide real power in watts by √3 × line-to-line voltage × power factor",
    "Open Three-phase AC current to check the result of about 17.32 A",
  ],
  de: [
    "Berechnung des Drehstroms ansehen",
    "Mit 12 kW, 400 V Leiterspannung und Leistungsfaktor 1 beginnen",
    "Wirkleistung in Watt durch √3 × Leiterspannung × Leistungsfaktor teilen",
    "Das Ergebnis von rund 17,32 A im Drehstromrechner prüfen",
  ],
  yo: [
    "Wo ìṣírò current ìpele mẹ́ta",
    "Bẹ̀rẹ̀ pẹ̀lú 12 kW, 400 V láàárín ìpele àti power factor 1",
    "Pín real power ní watt pẹ̀lú √3 × line-to-line voltage × power factor",
    "Ṣí Three-phase AC current láti ṣàyẹ̀wò èsì tó tó 17.32 A",
  ],
  pcm: [
    "Watch how to calculate three-phase current",
    "Start with 12 kW, 400 V line-to-line and power factor 1",
    "Divide real power for watts by √3 × line-to-line voltage × power factor",
    "Open Three-phase AC current to check di result of about 17.32 A",
  ],
} satisfies Record<Locale, readonly string[]>;

const recordings = {
  reference: { asset: "engineering-reference", steps: reference },
  billing: { asset: "customer-estimate", steps: billing },
  costs: { asset: "costs-carbon", steps: costs },
  scenarios: { asset: "scenario-comparison", steps: scenarios },
  ev: { asset: "ev-flexible-loads", steps: ev },
  renewables: { asset: "renewables-storage", steps: renewables },
  tools: { asset: "engineering-toolbox", steps: tools },
  quality: { asset: "power-quality", steps: quality },
  motors: { asset: "motors-supply", steps: motors },
  cables: { asset: "cables-protection", steps: cables },
  simulation: { asset: "schedules-simulation", steps: simulation },
  diagram: { asset: "single-line-studio", steps: diagram },
  boards: { asset: "boards-circuits", steps: boards },
  loads: { asset: "load-schedule", steps: loads },
  report: { asset: "engineering-report", steps: report },
  backup: { asset: "workspace-backup", steps: backup },
  history: { asset: "revision-comparison", steps: history },
  help: { asset: "help-search", steps: help },
};

export function WorkspaceRecording({
  locale,
  recording,
}: {
  locale: Locale;
  recording: keyof typeof recordings;
}) {
  const { asset, steps } = recordings[recording];
  const [title, ...instructions] = steps[locale];
  return (
    <section
      className="panel panel-pad"
      aria-labelledby={`${asset}-walkthrough`}
    >
      <h3 id={`${asset}-walkthrough`}>{title}</h3>
      <div className="pg-home-video">
        <video
          className="workspace-demo-video"
          controls
          playsInline
          preload="none"
          aria-label={title}
          poster={`./assets/workspace-demos/${asset}.jpg`}
          src={`./assets/workspace-demos/${asset}.webm`}
        />
        <ol>
          {instructions.map((instruction) => (
            <li key={instruction}>{instruction}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
