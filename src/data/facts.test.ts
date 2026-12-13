import { describe, expect, it } from "vitest";
import {
  connecticutProgramStats,
  healthierBenefits,
  homeGlanceStats,
  learnGlanceStats,
  schoolDesignBenefits,
  schoolGlanceStats,
  storyPilotStats,
} from "@/data/facts";

describe("snapshot facts", () => {
  it("keeps homepage figures inside the documented record", () => {
    const values = homeGlanceStats.map((stat) => stat.value);
    expect(values).toEqual(["12", "4 oz", "0g", "~30,000"]);
    expect(homeGlanceStats.every((stat) => /historical|documented|lab|school/i.test(`${stat.label} ${stat.note}`))).toBe(
      true,
    );
  });

  it("does not put historical pilot sales on the homepage or schools strip", () => {
    const publicValues = [...homeGlanceStats, ...schoolGlanceStats, ...connecticutProgramStats]
      .map((stat) => stat.value)
      .join(" ");
    expect(publicValues).not.toMatch(/\$/);
  });

  it("reserves the ~$1M figure for the story page", () => {
    expect(storyPilotStats.some((stat) => stat.value === "~$1M")).toBe(true);
  });

  it("covers the classroom resource with countable modules", () => {
    expect(learnGlanceStats.map((stat) => stat.value)).toEqual([
      "12",
      "5",
      "3",
      "2003–05",
    ]);
  });

  it("gives each school-design benefit a scannable figure", () => {
    expect(schoolDesignBenefits.map((benefit) => benefit.title)).toEqual([
      "Fruit based",
      "Ice-cream feel",
      "Lactose-free concept",
      "Made for students",
    ]);
    expect(schoolDesignBenefits.map((benefit) => benefit.figure)).toEqual([
      "12",
      "Smooth",
      "2003",
      "Kids",
    ]);
    expect(schoolDesignBenefits.every((benefit) => (benefit.figure ?? "").length > 0)).toBe(true);
    expect(
      schoolDesignBenefits.every((benefit) => benefit.description.split(" ").length <= 18),
    ).toBe(true);
  });

  it("keeps the fruit-at-the-center points defensible and scannable", () => {
    expect(healthierBenefits.map((benefit) => benefit.title)).toEqual([
      "Fruit, not dairy",
      "0 g fat on transcribed data",
      "Healthy Snack pilot",
      "Recipe to confirm",
    ]);
    // Each point is structural (fruit vs. dairy), historical (the Healthy Snack
    // pilot), or tied to transcribed laboratory data — never a bald present-tense claim.
    const copy = healthierBenefits
      .map((benefit) => `${benefit.title} ${benefit.description}`)
      .join(" ");
    expect(copy).toMatch(/historical laboratory transcript/i);
    expect(copy).toMatch(/Healthy Snack pilot/i);
    expect(healthierBenefits.every((benefit) => benefit.figure.length > 0)).toBe(true);
    expect(
      healthierBenefits.every((benefit) => benefit.description.split(" ").length <= 18),
    ).toBe(true);
  });
});
