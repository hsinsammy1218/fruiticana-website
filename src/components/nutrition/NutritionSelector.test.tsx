import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NutritionSelector } from "@/components/nutrition/NutritionSelector";
import { NUTRITION_DISCLOSURE_2026 } from "@/lib/nutrition-panel-model";

describe("NutritionSelector", () => {
  it("shows the default flavor panel with 2026 disclosure", () => {
    render(<NutritionSelector />);
    expect(screen.getByText(/historical lab data \(2008\)/i)).toBeInTheDocument();
    expect(screen.getByText(NUTRITION_DISCLOSURE_2026)).toBeInTheDocument();
  });

  it("selects a flavor by slug", () => {
    render(<NutritionSelector selectedSlug="strawberry" />);
    expect(screen.getByRole("heading", { name: "Strawberry" })).toBeInTheDocument();
  });
});