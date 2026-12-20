import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NutritionSelector } from "@/components/nutrition/NutritionSelector";
import { NUTRITION_DISCLOSURE_2026 } from "@/lib/nutrition-panel-model";

describe("NutritionSelector", () => {
  it("shows the default flavor panel with 2026 disclosure", () => {
    render(<NutritionSelector />);
    expect(screen.getByText(NUTRITION_DISCLOSURE_2026)).toBeInTheDocument();
    expect(screen.queryByText(/Needs current testing/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Confirm calories \(where missing\)/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/nutrition analysis/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/pending verification/i)).not.toBeInTheDocument();
    expect(screen.queryByText("Includes Added Sugars")).not.toBeInTheDocument();
    expect(screen.queryByText(/optional nutrients/i)).not.toBeInTheDocument();
  });

  it("selects a flavor by slug", () => {
    render(<NutritionSelector selectedSlug="strawberry" />);
    expect(screen.getByRole("heading", { name: "Strawberry" })).toBeInTheDocument();
    expect(screen.queryByText(/pending verification/i)).not.toBeInTheDocument();
  });
});