import { getTool } from "../tools";
export type NeutralLessonCurrents = readonly [number, number, number];
export const NEUTRAL_LESSON_ANGLES = [0, -120, 120] as const;
export function calculateNeutralLesson(currents: NeutralLessonCurrents) {
  if (
    currents.length !== 3 ||
    currents.some(
      (current) => !Number.isFinite(current) || current < 0 || current > 100,
    )
  )
    throw new Error("Enter three finite currents from 0 to 100 A.");
  const result = getTool("T28")?.calculate({
    l1: currents[0],
    angle1: 0,
    l2: currents[1],
    angle2: -120,
    l3: currents[2],
    angle3: 120,
  });
  if (!result || result.status !== "calculated")
    throw new Error("Neutral engine unavailable.");
  const [neutralA, realA, imaginaryA] = result.values.map((row) =>
    Number(row.value),
  );
  if (![neutralA, realA, imaginaryA].every(Number.isFinite))
    throw new Error("Invalid neutral result.");
  return {
    neutralA,
    realA,
    imaginaryA,
    sumMagnitudesA: currents.reduce((sum, current) => sum + current, 0),
  };
}
export function neutralLessonReport(currents: NeutralLessonCurrents) {
  return {
    version: 1,
    model: "three-phase-unity-pf-fundamental-neutral",
    nativeTool: "T28",
    rmsCurrentsA: [...currents],
    phaseAnglesDegrees: [...NEUTRAL_LESSON_ANGLES],
    powerFactor: 1,
    harmonicsIncluded: false,
    neutralModel: "ideal fixed neutral",
    results: calculateNeutralLesson(currents),
  };
}
