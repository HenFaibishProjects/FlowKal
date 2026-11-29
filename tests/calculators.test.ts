import { describe, expect, it } from "vitest";
import { calculateRevenue, calculateTime } from "../lib/calculators";

const time = { people: 2, hours: 8, value: 100, efficiency: 65, cost: 0, investment: 0 };
const revenue = { leads: 100, untreated: 20, close: 25, average: 800, recovery: 60 };

describe("time calculator", () => {
  it("annualizes 52 weeks and converts to eight-hour workdays", () => {
    const result = calculateTime(time);
    expect(result.monthlyHours).toBeCloseTo(69.333333);
    expect(result.savedHours).toBeCloseTo(45.066667);
    expect(result.remainingHours).toBeCloseTo(24.266667);
    expect(result.monthlyValue).toBeCloseTo(4506.666667);
    expect(result.yearlyValue).toBeCloseTo(54080);
    expect(result.yearlyDays).toBeCloseTo(67.6);
    expect(result.payback).toBe(0);
  });

  it("accounts for recurring costs and upfront investment", () => {
    const result = calculateTime({ ...time, cost: 1506.666666666667, investment: 6000 });
    expect(result.netMonthly).toBeCloseTo(3000);
    expect(result.payback).toBeCloseTo(2);
    expect(result.firstYearNet).toBeCloseTo(30000);
  });

  it("avoids payback for zero or negative monthly net value", () => {
    expect(calculateTime({ ...time, efficiency: 0 }).payback).toBeNull();
    expect(calculateTime({ ...time, cost: 5000, investment: 1000 }).firstYearNet).toBeCloseTo(-6920);
    expect(calculateTime({ ...time, cost: 5000 }).payback).toBeNull();
  });

  it("handles invalid inputs and caps savings at baseline hours", () => {
    expect(calculateTime({ ...time, people: NaN, hours: -10 }).monthlyHours).toBe(0);
    expect(calculateTime({ ...time, efficiency: 500 }).remainingHours).toBe(0);
  });
});

describe("revenue calculator", () => {
  it("applies missed, recovered and close rates independently", () => {
    expect(calculateRevenue(revenue)).toEqual({ missed: 20, recovered: 12, monthly: 2400, yearly: 28800 });
  });

  it("handles zero, invalid and out-of-range rates", () => {
    expect(calculateRevenue({ ...revenue, recovery: 0 }).yearly).toBe(0);
    expect(calculateRevenue({ ...revenue, close: Infinity }).monthly).toBe(0);
    expect(calculateRevenue({ ...revenue, untreated: -2 }).missed).toBe(0);
    expect(calculateRevenue({ ...revenue, recovery: 170 }).recovered).toBe(20);
  });
});
