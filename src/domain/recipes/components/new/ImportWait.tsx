import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import type { CSSProperties } from "react";
import { useSeconds, WaitSteps } from "../../../../components/wait/WaitSteps";
import { SimmerPot } from "../wait/SimmerPot";
import type { ImportPhase, ImportPreview, ImportProgress } from "./useRecipeSource";

export type ImportWaitProps = {
  progress: ImportProgress;
  /** Whether a model is there to read the whole recipe: the list names that step only then. */
  aiAvailable: boolean;
  /** End the model's step and go on without it: offered only while one runs. */
  onSkip?: () => void;
};

const SKIP_READING = "Skip, and keep the author’s words";

/** What Skip says while each of a model's steps runs: what the household then does itself. */
const SKIP_LABELS: Partial<Record<ImportPhase, string>> = {
  read: "Skip, and type it in yourself",
  interpret: SKIP_READING,
  check: SKIP_READING,
  fix: SKIP_READING,
  recheck: SKIP_READING,
};

/** What each phase of the model's reading is headed while it runs. */
const HEADLINES: Partial<Record<ImportPhase, string>> = { recheck: "Checking it once more" };

/** The steps a read goes through, by what it was made from, each with its name in the list and as the headline while it runs. */
function stepsFor({ from, stub, phase }: ImportProgress, aiAvailable: boolean): { phase: ImportPhase; label: string }[] {
  const first = { page: "Getting the page", text: "Reading your text", file: "Reading the file" }[from];
  if (from === "file" || !aiAvailable)
    return [
      { phase: "get", label: first },
      { phase: "match", label: "Matching your ingredients" },
    ];
  return [
    { phase: "get", label: first },
    ...(stub ? [{ phase: "read" as const, label: "Finding the recipe on the page" }] : []),
    { phase: "interpret", label: "Reading the recipe" },
    { phase: "check", label: "Checking it against the original" },
    // Only when the check found something.
    ...(phase === "fix" || phase === "recheck" ? [{ phase: "fix" as const, label: "Fixing what it found" }] : []),
  ];
}

/**
 * What an import shows while it runs, in place of its source's form: the pot
 * simmering over where the read has got to, and beside it the recipe card
 * filling in. Until the page is read the card is grey bars shimmering; then its
 * photo, name and lines land one after another. The pot and the steps are the page's own
 * chrome, the recipe the one card (design-language.md, rule 1). The model's
 * steps are the ones the server says it is at; its fetch and read of the page
 * are one, and too quick to tell apart.
 */
export function ImportWait({ progress, aiAvailable, onSkip }: ImportWaitProps) {
  const seconds = useSeconds(progress.startedAt);
  const steps = stepsFor(progress, aiAvailable);
  const at = Math.max(
    0,
    steps.findIndex((step) => step.phase === (progress.phase === "recheck" ? "fix" : progress.phase))
  );
  // The long wait: a model's step, or its whole read of a paste.
  const boil = progress.phase in SKIP_LABELS || (progress.from === "text" && progress.phase === "get" && aiAvailable);

  return (
    // One column held to the page's width on a phone (`minmax(0,1fr)`): a grid's track otherwise grows to its longest unbreakable line.
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 desktop:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] desktop:items-center" data-testid="import-wait">
      <div className="flex flex-col items-center gap-4 text-center">
        <SimmerPot boil={boil} className="w-36 desktop:w-52" />
        <div className="flex flex-col items-center gap-1">
          <h2 className="text-lg font-medium" role="status">
            {`${HEADLINES[progress.phase] ?? steps[at]!.label}…`}
          </h2>
          <Muted as="p" className="text-sm tabular-nums">
            {boil ? "This can take a minute or two." : "\u00a0"}
            {seconds >= 3 && <span> {seconds} s</span>}
          </Muted>
        </div>

        {/* A phone keeps to the headline, which names the step running, so the recipe filling in is in view. */}
        <WaitSteps labels={steps.map((step) => step.label)} at={at} label="Import progress" className="mobile:hidden" />

        {onSkip !== undefined && (
          <Button type="button" variant="ghost" intent="neutral" size="sm" onClick={onSkip}>
            {SKIP_LABELS[progress.phase] ?? "Skip"}
          </Button>
        )}
      </div>

      <RecipeSketch found={progress.found} />
    </div>
  );
}

/** How many of the found recipe's lines the card shows before "and N more". */
const SHOWN_INGREDIENTS = 6;
const SHOWN_STEPS = 3;

/** One line landing in its turn: `--i` is its place in the card's order. */
const turn = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The recipe as the read has it, filling in: grey bars shimmering until there
 * is something to show, then the photo, the name and the lines in order.
 */
function RecipeSketch({ found }: { found: ImportPreview | null }) {
  if (found === null) {
    return (
      <Card variant="elevated" size="lg" className="flex flex-col gap-5 mobile:p-4" aria-hidden="true" data-testid="import-sketch">
        <div className="flex items-center gap-3">
          <div className="sketch-bar size-16 shrink-0 rounded-lg" />
          <div className="flex grow flex-col gap-2">
            <div className="sketch-bar h-4 w-2/3 rounded" />
            <div className="sketch-bar h-3 w-1/2 rounded" />
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          {["w-3/4", "w-1/2", "w-2/3", "w-5/12", "w-3/5"].map((width) => (
            <div key={width} className={cn("sketch-bar h-3 rounded", width)} />
          ))}
        </div>
        <div className="flex flex-col gap-2.5">
          {["w-full", "w-11/12", "w-4/5"].map((width) => (
            <div key={width} className={cn("sketch-bar h-3 rounded", width)} />
          ))}
        </div>
      </Card>
    );
  }

  const facts = [
    found.host,
    found.ingredients > 0 && `${found.ingredients} ingredient${found.ingredients === 1 ? "" : "s"}`,
    found.steps > 0 && `${found.steps} step${found.steps === 1 ? "" : "s"}`,
  ].filter(Boolean);
  const ingredients = found.ingredientLines.slice(0, SHOWN_INGREDIENTS);
  const steps = found.stepLines.slice(0, SHOWN_STEPS);
  const moreIngredients = found.ingredientLines.length - ingredients.length;

  return (
    <Card variant="elevated" size="lg" className="flex flex-col gap-5 text-left mobile:p-4" data-testid="import-found">
      <div className="flex items-center gap-3">
        {found.image !== null && <img src={found.image} alt="" className="sketch-photo size-16 shrink-0 rounded-lg object-cover" />}
        <div className="sketch-land flex min-w-0 flex-col" style={turn(0)}>
          <span className="font-display text-xl leading-tight">{found.name || "Untitled recipe"}</span>
          {facts.length > 0 && (
            <Muted as="span" className="block truncate text-sm">
              {facts.join(" · ")}
            </Muted>
          )}
        </div>
      </div>

      {ingredients.length > 0 && (
        <section className="flex flex-col gap-2">
          <SectionTitle as="h3" className="sketch-land" style={turn(1)}>
            Ingredients
          </SectionTitle>
          <ul className="flex flex-col gap-1.5 text-sm">
            {ingredients.map((line, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the lines are the page's, in its order, and never reorder while shown.
              <li key={index} className="sketch-land flex gap-2" style={turn(2 + index)}>
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-fg-subtle" aria-hidden="true" />
                <span className="min-w-0 truncate">{line}</span>
              </li>
            ))}
          </ul>
          {moreIngredients > 0 && (
            <Muted as="p" className="sketch-land text-sm" style={turn(2 + ingredients.length)}>
              and {moreIngredients} more
            </Muted>
          )}
        </section>
      )}

      {steps.length > 0 && (
        <section className="flex flex-col gap-2">
          <SectionTitle as="h3" className="sketch-land" style={turn(3 + ingredients.length)}>
            Method
          </SectionTitle>
          <ol className="flex flex-col gap-2 text-sm">
            {steps.map((line, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: as the ingredients, the page's own order.
              <li key={index} className="sketch-land flex gap-2" style={turn(4 + ingredients.length + index)}>
                <span className="w-4 shrink-0 font-medium text-fg-subtle tabular-nums">{index + 1}</span>
                <span className="line-clamp-2 min-w-0">{line}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </Card>
  );
}
