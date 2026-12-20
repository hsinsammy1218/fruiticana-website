import { render, screen } from "@testing-library/react";
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NutritionPanel } from "@/components/nutrition/NutritionPanel";
import { flavors, getFlavor } from "@/data/flavors";
import {
  NUTRITION_DISCLOSURE_2026,
  NUTRITION_HEADING_2026,
} from "@/lib/nutrition-panel-model";

const metadataLabels = [
  "Nutrient source",
  "Verification status",
  "Laboratory analysis date",
  "Labeling standard",
  "Calculation date",
  "Formulation version",
  "Report number",
] as const;

describe("NutritionPanel", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the 2026 FDA-format panel for a flavor", () => {
    const mango = getFlavor("mango");
    if (!mango) throw new Error("mango flavor missing");

    render(<NutritionPanel flavor={mango} />);

    expect(screen.getByRole("heading", { name: "Mango" })).toBeInTheDocument();
    expect(screen.queryByText(/historical lab data \(2008\)/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/nutrition analysis/i)).not.toBeInTheDocument();
    expect(screen.getByText(NUTRITION_HEADING_2026)).toBeInTheDocument();
    expect(screen.getByText(NUTRITION_DISCLOSURE_2026)).toBeInTheDocument();
    expect(screen.queryByText(/Needs current testing/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Confirm calories \(where missing\)/i)).not.toBeInTheDocument();
    expect(screen.getByText(/1\/2 cup \(4 oz\)/)).toBeInTheDocument();
    expect(screen.getByText("Calories")).toBeInTheDocument();
    expect(screen.getByText("150")).toBeInTheDocument();
    expect(screen.queryByText(/calories from fat/i)).not.toBeInTheDocument();
    expect(screen.getByText("Total Sugars")).toBeInTheDocument();
    expect(screen.queryByText("Includes Added Sugars")).not.toBeInTheDocument();
    expect(screen.queryByText("Vitamin D")).not.toBeInTheDocument();
    expect(screen.queryByText(/pending verification/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/optional nutrients/i)).not.toBeInTheDocument();
    expect(screen.queryByText("Vitamin A")).not.toBeInTheDocument();
    expect(screen.queryByText("Vitamin C")).not.toBeInTheDocument();
    expect(screen.getByText("Potassium")).toBeInTheDocument();
    expect(screen.getAllByText(/calculated from USDA data/i).length).toBeGreaterThan(0);
    expect(screen.getByText("150mg")).toBeInTheDocument();
    expect(screen.getByText(/2,000 calories a day is used for general nutrition advice/i)).toBeInTheDocument();
    for (const label of metadataLabels) {
      expect(screen.queryByText(label)).not.toBeInTheDocument();
    }
    expect(screen.queryByText("20080318F")).not.toBeInTheDocument();
  });

  it("hides metadata rows on every flavor panel while keeping heading and disclosure", () => {
    expect(flavors).toHaveLength(12);

    for (const flavor of flavors) {
      const { unmount } = render(<NutritionPanel flavor={flavor} />);

      expect(screen.getByText(NUTRITION_HEADING_2026)).toBeInTheDocument();
      expect(screen.getByText(NUTRITION_DISCLOSURE_2026)).toBeInTheDocument();
      for (const label of metadataLabels) {
        expect(screen.queryByText(label)).not.toBeInTheDocument();
      }
      expect(screen.queryByText(flavor.nutrition.metadata.reportNumber)).not.toBeInTheDocument();

      unmount();
    }
  });

  it("hides pending-verification rows on every flavor panel without inventing values", () => {
    const reportedVitaminD = new Set(["raisin", "lemonade", "grapefruit", "apple"]);

    for (const flavor of flavors) {
      const { unmount } = render(<NutritionPanel flavor={flavor} />);

      expect(screen.getByText(NUTRITION_HEADING_2026)).toBeInTheDocument();
      expect(screen.getByText(NUTRITION_DISCLOSURE_2026)).toBeInTheDocument();
      expect(screen.queryByText(/pending verification/i)).not.toBeInTheDocument();
      expect(screen.queryByText("Includes Added Sugars")).not.toBeInTheDocument();
      expect(screen.queryByText(/optional nutrients/i)).not.toBeInTheDocument();
      expect(screen.queryByText("Vitamin A")).not.toBeInTheDocument();
      expect(screen.queryByText("Vitamin C")).not.toBeInTheDocument();
      expect(screen.getByText("Total Sugars")).toBeInTheDocument();
      expect(screen.getByText("Calcium")).toBeInTheDocument();
      expect(screen.getByText("Iron")).toBeInTheDocument();
      expect(screen.getByText("Potassium")).toBeInTheDocument();
      expect(screen.getAllByText(/calculated from USDA data/i).length).toBeGreaterThan(0);

      if (reportedVitaminD.has(flavor.slug)) {
        expect(screen.getByText("Vitamin D")).toBeInTheDocument();
        expect(screen.getByText("0mcg")).toBeInTheDocument();
      } else {
        expect(screen.queryByText("Vitamin D")).not.toBeInTheDocument();
      }

      unmount();
    }
  });

  it("shows FDA-rounded Banana calories marked as calculated from USDA data", () => {
    const banana = getFlavor("banana");
    if (!banana) throw new Error("banana flavor missing");

    render(<NutritionPanel flavor={banana} />);

    expect(
      screen.getByText((_, node) => node?.textContent === "Calories (calculated from USDA data)"),
    ).toBeInTheDocument();
    expect(screen.getByText("90", { selector: "span.tabular-nums" })).toBeInTheDocument();
    expect(screen.getAllByText(/calculated from USDA data/i).length).toBeGreaterThan(0);
    expect(
      screen.queryByText(/calorie value for this flavor was not legible/i),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("\u2014")).not.toBeInTheDocument();
    expect(screen.getByText(NUTRITION_HEADING_2026)).toBeInTheDocument();
    expect(screen.getByText(NUTRITION_DISCLOSURE_2026)).toBeInTheDocument();
    expect(screen.queryByText(/pending verification/i)).not.toBeInTheDocument();
    expect(screen.getByText("Calcium")).toBeInTheDocument();
    expect(screen.getByText("Iron")).toBeInTheDocument();
    expect(screen.getByText("Potassium")).toBeInTheDocument();
    expect(screen.queryByText("Vitamin D")).not.toBeInTheDocument();
  });
});