import { cn } from "@/lib/cn";
import { PENDING_VERIFICATION } from "@/lib/fda-reference";
import { buildNutritionPanelModel } from "@/lib/nutrition-panel-model";
import { HistoricalNotice } from "@/components/ui/HistoricalNotice";
import type { Flavor } from "@/data/flavors";

function Row({
  label,
  amount,
  percentDv,
  indent,
  strong,
}: {
  label: string;
  amount: string;
  percentDv?: string;
  indent?: boolean;
  strong?: boolean;
}) {
  const pending = amount === PENDING_VERIFICATION;
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-3 border-b border-line py-2 text-sm sm:text-[0.9375rem]",
        indent && "pl-4",
      )}
    >
      <span className={cn(strong ? "font-semibold text-green-deep" : "text-ink")}>
        <span className={cn(strong && "font-bold")}>{label}</span>{" "}
        <span
          className={cn(
            pending ? "text-amber-900/80 italic" : "text-muted",
            strong && !pending && "font-medium text-ink",
          )}
        >
          {amount}
        </span>
      </span>
      {percentDv ? (
        <span className="shrink-0 font-semibold text-green-deep">{percentDv}</span>
      ) : null}
    </div>
  );
}

export function NutritionPanel({ flavor }: { flavor: Flavor }) {
  const model = buildNutritionPanelModel(flavor.nutrition);

  return (
    <article
      className="rounded-xl2 border border-line bg-card p-4 shadow-soft sm:p-6"
      aria-labelledby={`nutrition-heading-${flavor.slug}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="h-3.5 w-3.5 shrink-0 rounded-full"
            style={{ backgroundColor: flavor.accent }}
            aria-hidden="true"
          />
          <h3
            id={`nutrition-heading-${flavor.slug}`}
            className="text-lg font-bold text-green-deep sm:text-xl"
          >
            {flavor.name}
          </h3>
        </div>
        <HistoricalNotice variant="inline" label="Historical lab data (2008)" />
      </div>

      <p className="mt-3 text-sm font-semibold text-green-deep">{model.heading}</p>
      <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">{model.disclosure}</p>

      <div className="mt-4 max-w-md border-t-4 border-green-deep pt-2">
        <p className="font-display text-2xl font-extrabold leading-tight text-green-deep sm:text-[1.75rem]">
          Nutrition Facts
        </p>
        <p className="mt-2 text-sm text-muted">
          <span className="font-semibold text-ink">Serving size</span>{" "}
          {model.servingSize} ({model.servingGrams} g)
        </p>

        <div className="mt-2 border-b-4 border-green-deep pb-2">
          <div className="flex items-end justify-between gap-4">
            <span className="text-base font-bold text-green-deep sm:text-lg">Calories</span>
            <span className="font-sans text-4xl font-extrabold tabular-nums text-green-deep sm:text-[2.75rem]">
              {model.calories}
            </span>
          </div>
        </div>

        <p className="mt-1.5 text-right text-xs font-medium text-muted">% Daily Value*</p>

        <div className="mt-0.5">
          {model.rows.map((row) => (
            <Row
              key={row.label}
              label={row.label}
              amount={row.amount}
              percentDv={row.percentDv}
              indent={row.indent}
              strong={row.strong}
            />
          ))}
        </div>

        <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm sm:text-[0.9375rem]">
          {model.micronutrients.map((item) => (
            <Row
              key={item.label}
              label={item.label}
              amount={item.amount}
              percentDv={item.percentDv}
            />
          ))}
        </div>

        {model.optionalVitamins.length > 0 ? (
          <div className="mt-2 space-y-1.5 border-t border-dashed border-line pt-2 text-sm text-muted">
            <p className="text-xs font-semibold uppercase tracking-wide">Optional nutrients</p>
            {model.optionalVitamins.map((item) => (
              <Row
                key={item.label}
                label={item.label}
                amount={item.amount}
                percentDv={item.percentDv}
              />
            ))}
          </div>
        ) : null}

        <p className="mt-3 text-[0.6875rem] leading-relaxed text-muted sm:text-xs">
          {model.footnote}
          {model.bananaCalorieNote ? ` ${model.bananaCalorieNote}` : ""}
        </p>
        <p className="mt-2 text-[0.6875rem] text-muted sm:text-xs">
          Laboratory report #{model.metadata.reportNumber} ({model.metadata.laboratoryAnalysisDate}
          ). Labeling calculated {model.metadata.calculationDate} using{" "}
          {model.metadata.nutritionLabelingStandard} presentation.
        </p>
      </div>
    </article>
  );
}