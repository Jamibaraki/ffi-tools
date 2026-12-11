import { describe, it, expect } from "vitest";
import { datesOverlap } from "../../convex/lib/loanRules";

describe("datesOverlap", () => {
  it("detects overlapping date ranges", () => {
    expect(datesOverlap(10, 20, 15, 25)).toBe(true);
  });

  it("detects non-overlapping date ranges", () => {
    expect(datesOverlap(10, 20, 21, 30)).toBe(false);
  });

  it("allows ranges that meet at the boundary", () => {
    expect(datesOverlap(10, 20, 20, 30)).toBe(false);
  });

  it("detects one range contained within another", () => {
    expect(datesOverlap(10, 30, 15, 20)).toBe(true);
  });
});
