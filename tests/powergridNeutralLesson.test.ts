import { describe, expect, it } from "vitest";
import {
  calculateNeutralLesson,
  neutralLessonReport,
} from "../src/engine/powergridNeutralLesson";
describe("POWERGRID three-phase neutral teaching cases using native T28", () => {
  it("balances three 120-degree RMS vectors rather than adding magnitudes", () => {
    const balanced = calculateNeutralLesson([10, 10, 10]);
    expect(balanced.neutralA).toBeCloseTo(0, 10);
    expect(balanced.sumMagnitudesA).toBe(30);
    expect(calculateNeutralLesson([10, 0, 0]).neutralA).toBe(10);
    expect(calculateNeutralLesson([0, 0, 0]).neutralA).toBe(0);
  });
  it("matches the independent unequal-load phasor reference and linear scaling", () => {
    const unequal = calculateNeutralLesson([10, 5, 0]);
    expect(unequal.realA).toBeCloseTo(7.5);
    expect(unequal.imaginaryA).toBeCloseTo((-5 * Math.sqrt(3)) / 2);
    expect(unequal.neutralA).toBeCloseTo(Math.sqrt(75));
    expect(calculateNeutralLesson([20, 10, 0]).neutralA).toBeCloseTo(
      2 * unequal.neutralA,
    );
    expect(calculateNeutralLesson([0, 10, 5]).neutralA).toBeCloseTo(
      unequal.neutralA,
    );
  });
  it("rejects invalid current inputs instead of exporting plausible results", () => {
    for (const bad of [NaN, Infinity, -1, 101])
      expect(() => calculateNeutralLesson([bad, 10, 10])).toThrow();
  });
  it("exports exactly the isolated teaching assumptions and actual results", () => {
    const currents = [10, 5, 0] as const;
    const report = neutralLessonReport(currents);
    expect(report.nativeTool).toBe("T28");
    expect(report.phaseAnglesDegrees).toEqual([0, -120, 120]);
    expect(report.harmonicsIncluded).toBe(false);
    expect(report.powerFactor).toBe(1);
    expect(report.results.neutralA).toBeCloseTo(Math.sqrt(75));
    expect(currents).toEqual([10, 5, 0]);
    expect(JSON.stringify(report)).not.toMatch(/customer|email|projectId/);
  });
});
