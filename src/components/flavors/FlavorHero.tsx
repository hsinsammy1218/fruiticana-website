import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { FlavorImage } from "@/components/flavors/FlavorImage";
import { NutritionPanel } from "@/components/nutrition/NutritionPanel";
import { ArrowRightIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import type { Flavor } from "@/data/flavors";

export function FlavorHero({ flavor }: { flavor: Flavor }) {
  return (
    <section
      className="relative overflow-hidden"
      style={{ ["--accent" as string]: flavor.accent }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.10]"
        style={{ backgroundColor: "var(--accent)" }}
      />
      <Container className="py-8 sm:py-10 lg:py-12">
        <Link
          href="/product#flavors"
          className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-green-600 hover:text-green-700"
        >
          <ArrowRightIcon width={16} height={16} className="rotate-180" />
          All flavors
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span
            className="inline-flex items-center gap-2 rounded-pill px-3 py-1 text-xs font-semibold text-green-deep"
            style={{ backgroundColor: "color-mix(in srgb, var(--accent) 22%, var(--color-card))" }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--accent)" }}
            />
            {flavor.category}
          </span>
        </div>
        <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">{flavor.name}</h1>
        <p className="mt-2 text-xl font-medium text-muted">
          {flavor.tagline}
        </p>
        <p className="mt-3 max-w-3xl text-lg leading-[1.75] text-muted">
          {flavor.detail}
        </p>

        <div className="mt-6 grid grid-cols-1 items-start gap-5 md:grid-cols-2 md:gap-6 lg:gap-8">
          <div className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl2 border border-line bg-card shadow-soft">
              <FlavorImage flavor={flavor} priority fill className="object-center" />
            </div>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              {flavor.name} is part of the original documented lineup. The fruit
              photo stands in until a rights-cleared product photo is available.
              The nutrition panel uses historical 2008 laboratory data presented
              in the 2026 FDA format — not a current product label.
            </p>
          </div>

          <div id="nutrition" className="min-w-0 scroll-mt-24">
            <h2 className="font-display text-2xl text-green-deep sm:text-3xl">
              Nutrition Facts
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Nutrition Information — 2026 FDA Format for {flavor.name} (historical lab data).
            </p>
            <div className="mt-3">
              <NutritionPanel flavor={flavor} />
            </div>
            <div className="mt-4">
              <Button href={`/product?flavor=${flavor.slug}#nutrition`}>
                Compare all flavor panels
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
