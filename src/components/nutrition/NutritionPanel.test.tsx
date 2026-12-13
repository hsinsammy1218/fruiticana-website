import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NutritionPanel } from "@/components/nutrition/NutritionPanel";
import { getFlavor } from "@/data/flavors";
import {
  NUTRITION_DISCLOSURE_2026,
  NUTRITION_HEADING_2026,
} from "@/lib/nutrition-panel-model";

describe("NutritionPanel", () => {
  it("renders the 2026 FDA-format panel for a flavor", () => {
    const mango = getFlavor("mango");
    if (!mango) throw new Error("mango flavor missing");

    render(<NutritionPanel flavor={mango} />);

    expect(screen.getByRole("heading", { name: "Mango" })).toBeInTheDocument();
    expect(screen.queryByText(/historical lab data \(2008\)/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/nutrition analysis/i)).not.toBeInTheDocument();
    expect(screen.getByText(NUTRITION_HEADING_2026)).toBeInTheDocument();
    expect(screen.getByText(NUTRITION_DISCLOSURE_2026)).toBeInTheDocument();
    expect(screen.getByText(/1\/2 cup \(4 oz\)/)).toBeInTheDocument();
    expect(screen.getByText("Calories")).toBeInTheDocument();
    expect(screen.getByText("150")).toBeInTheDocument();
    expect(screen.queryByText(/calories from fat/i)).not.toBeInTheDocument();
    expect(screen.getByText("Total Sugars")).toBeInTheDocument();
    expect(screen.getByText("Includes Added Sugars")).toBeInTheDocument();
    expect(screen.getByText("Vitamin D")).toBeInTheDocument();
    expect(screen.getByText("Potassium")).toBeInTheDocument();
    expect(screen.getByText(/2,000 calories a day is used for general nutrition advice/i)).toBeInTheDocument();
    expect(screen.getByText("Nutrient source")).toBeInTheDocument();
    expect(screen.getByText("Report number")).toBeInTheDocument();
    expect(screen.getByText("20080318F")).toBeInTheDocument();
  });

  it("leaves Banana calories blank rather than guessing", () => {
    const banana = getFlavor("banana");
    if (!banana) throw new Error("banana flavor missing");

    render(<NutritionPanel flavor={banana} />);

    expect(screen.getByText("Calories")).toBeInTheDocument();
    expect(screen.getByText("\u2014")).toBeInTheDocument();
    expect(
      screen.getByText(/calorie value for this flavor was not legible/i),
    ).toBeInTheDocument();
  });
});