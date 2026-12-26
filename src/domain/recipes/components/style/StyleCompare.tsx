import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Message } from "@sixthshift/design-system/message";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { Textarea } from "@sixthshift/design-system/textarea";
import { cn } from "@sixthshift/design-system/utils";
import { type CSSProperties, useId, useState } from "react";
import { PencilIcon } from "../../../../components/ui/icons";
import { Markdown } from "../../../../components/ui/Markdown";
import { useLayout } from "../../../../lib/useLayout";
import { formProblem, printable } from "../../draft";
import type { LeftNote, RestyledPart, RestyledRecipe, RestyledStep } from "../../style";
import { StepFormEditor } from "../form/StepFormEditor";
import { Keeping } from "../recipe/Keeping";
import { MethodLead } from "../recipe/MethodLead";
import { NoteMarks, NoteNumber, RecipeNotesProvider } from "../recipe/NoteLinks";
import { StepWords } from "../recipe/StepWords";
import { type Choice, findingMessage, type PlacedFinding, partHeading, stepKey } from "./styleSession";

/**
 * A step of the rewrite edited in place: in the form, its lines, as the editor
 * and quick edit have them; in words, its text. A form turned into text here is
 * then the second. Done holds a form with a line left empty and says which.
 */
function StepEditing({ n, step, onDraft, onDone }: { n: number; step: RestyledStep; onDraft: (step: RestyledStep) => void; onDone: () => void }) {
  const [checked, setChecked] = useState(false);
  const actions = step.actions ?? [];
  const done = () => (formProblem(actions) === null ? onDone() : setChecked(true));
  return (
    <div className="flex flex-col gap-2">
      {actions.length > 0 ? (
        <StepFormEditor title={step.title} actions={actions} name={`Step ${n}`} onChange={onDraft} checked={checked} />
      ) : (
        <FormField label={`Step ${n} text`}>
          <Textarea
            value={step.text}
            onChange={(event) => onDraft({ ...step, text: event.target.value, actions: null })}
            autosize
            rows={3}
            className="text-base"
          />
        </FormField>
      )}
      <div>
        <Button type="button" variant="outline" intent="neutral" size="sm" onClick={done}>
          Done
        </Button>
      </div>
    </div>
  );
}

/** What the check found on one step or line, said there. */
function Findings({ found }: { found: readonly PlacedFinding[] }) {
  return found.map(({ kind, quote, problem }) => (
    <Message key={`${kind}:${quote}:${problem}`} intent="warning" size="sm" data-testid="style-finding">
      {problem}
    </Message>
  ));
}

/** An ingredient line of the rewrite, pressed to change it. */
function EditableLine({ line, note, noteIds, onEdit }: { line: string; note: string; noteIds: readonly string[]; onEdit: () => void }) {
  return (
    <button
      type="button"
      className="-mx-1.5 flex w-[calc(100%+0.75rem)] items-center gap-2 rounded-md px-1.5 py-0.5 text-left hover:bg-bg-subtle-hovered focus-visible:outline-2 focus-visible:outline-border-brand pointer-coarse:min-h-11"
      aria-label={`Edit ${line}`}
      onClick={onEdit}
    >
      <span className="min-w-0 flex-1">
        {line}
        {note !== "" && <span className="text-fg-subtle">, {note}</span>}
        <NoteMarks noteIds={noteIds} />
      </span>
      <span className="shrink-0 text-fg-subtle" aria-hidden="true">
        <PencilIcon size={14} />
      </span>
    </button>
  );
}

/** One step: its number, its words as the recipe page draws them, and on the version being saved, if it is the rewrite, an Edit that opens it. */
function Step(props: {
  n: number;
  step: RestyledStep;
  editable: boolean;
  editing: boolean;
  findings: readonly PlacedFinding[];
  onEdit: () => void;
  onDraft: (step: RestyledStep) => void;
  onDone: () => void;
}) {
  const { n, step, editable, editing, findings } = props;
  const support = step.actions ? "" : step.summary.trim();
  // A line left empty is not drawn; Save says so.
  const drawn = step.actions ? { ...step, actions: printable(step.actions) } : step;
  return (
    <li className="style-step-land grid grid-cols-[2rem_minmax(0,1fr)] gap-x-1 py-3" style={{ "--i": n } as CSSProperties} data-testid="style-step">
      <span className="font-display text-lg font-semibold leading-snug text-fg-subtle" aria-hidden="true">
        {n}
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        {editing ? (
          <StepEditing n={n} step={step} onDraft={props.onDraft} onDone={props.onDone} />
        ) : (
          <div className="flex flex-col gap-1">
            {step.title.trim() !== "" && <span className="font-semibold">{step.title}</span>}
            <StepWords step={drawn} />
            {support !== "" && <Markdown source={support} className="text-sm text-fg-subtle" />}
          </div>
        )}
        <Findings found={findings} />
        {editable && !editing && (
          <div>
            <Button type="button" size="sm" variant="ghost" intent="neutral" aria-label={`Edit step ${n}`} onClick={props.onEdit}>
              Edit
            </Button>
          </div>
        )}
      </div>
    </li>
  );
}

export type RecipeVersionProps = {
  recipe: RestyledRecipe;
  /** Every ingredient line of the recipe, which its parts name by number. */
  lines: readonly string[];
  /** What each line can be made with instead, by the same number. */
  swaps?: readonly (readonly string[])[];
  /** The notes under it. */
  notes?: readonly LeftNote[];
  /** Whether its steps can be edited: the rewrite, while it is the one being saved. */
  editable?: boolean;
  editing?: string | null;
  /** What the check found, each drawn at its step or line. */
  findings?: readonly PlacedFinding[];
  /** Asked to change a line, by its place in the recipe; its note is the one shown. */
  onEditLine?: (row: number, note: string) => void;
  onEdit?: (key: string | null) => void;
  onDraft?: (key: string, step: RestyledStep) => void;
};

/**
 * A recipe as it will read, in the recipe page's own pieces: what to know
 * before the first step, each part's heading, its ingredient lines with their
 * notes and its steps numbered through the recipe, how it keeps, and the
 * recipe's own notes.
 */
export function RecipeVersion({
  recipe,
  lines,
  swaps = [],
  notes = [],
  editable = false,
  editing = null,
  findings = [],
  onEditLine,
  onEdit,
  onDraft,
}: RecipeVersionProps) {
  let n = 0;
  /** The notes the row in each place points at, which the notes themselves say. */
  const seen = (row: number) => notes.flatMap(({ id, rows }) => (id !== undefined && rows?.includes(row) ? [id] : []));
  const linked = {
    notes,
    parts: recipe.parts.map((part) => ({ ingredients: part.rows.map((row) => ({ noteIds: seen(row) })), steps: part.steps })),
  };
  const onRow = (row: number) => findings.filter(({ at }) => at !== null && "row" in at && at.row === row);
  const onStep = (key: string) => findings.filter(({ at }) => at !== null && "step" in at && at.step === key);
  return (
    <RecipeNotesProvider recipe={linked}>
      <div className="flex flex-col gap-5">
        <MethodLead recipe={recipe} />
        {recipe.parts.map((part, p) => {
          // A part with nothing in it, the main body once every line sits under a heading, is not shown.
          if (part.rows.length === 0 && part.steps.length === 0) return null;
          const heading = partHeading(part.name);
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: the parts, in order; the list is only ever replaced.
            <section key={p} className="flex flex-col gap-2" aria-label={heading}>
              <SectionTitle as="h3">{heading}</SectionTitle>
              {part.rows.length > 0 && (
                <ul className="flex flex-col gap-1.5 rounded-lg bg-bg-subtle px-3 py-2.5" aria-label={`${heading} ingredients`}>
                  {part.rows.map((row, i) => {
                    const note = (part.notes[i] ?? "").trim();
                    return (
                      <li key={row} className="flex flex-col gap-1.5 text-sm leading-snug">
                        {editable && onEditLine ? (
                          <EditableLine line={lines[row] ?? ""} note={note} noteIds={seen(row)} onEdit={() => onEditLine(row, note)} />
                        ) : (
                          <span>
                            {lines[row] ?? ""}
                            {note !== "" && <span className="text-fg-subtle">, {note}</span>}
                            <NoteMarks noteIds={seen(row)} />
                          </span>
                        )}
                        {(swaps[row] ?? []).length > 0 && (
                          <span className="flex flex-col text-fg-subtle">
                            {swaps[row]!.map((swap) => (
                              <span key={swap}>{swap}</span>
                            ))}
                          </span>
                        )}
                        <Findings found={onRow(row)} />
                      </li>
                    );
                  })}
                </ul>
              )}
              {part.steps.length > 0 && (
                <ol className="flex flex-col divide-y divide-border-subtle" aria-label={`${heading} steps`}>
                  {part.steps.map((step, s) => {
                    n += 1;
                    const key = stepKey(p, s);
                    return (
                      <Step
                        key={key}
                        n={n}
                        step={step}
                        editable={editable}
                        editing={editable && editing === key}
                        findings={onStep(key)}
                        onEdit={() => onEdit?.(key)}
                        onDraft={(edit) => onDraft?.(key, edit)}
                        onDone={() => onEdit?.(null)}
                      />
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })}
        <Keeping lines={recipe.keeping} plain />
        {notes.length > 0 && (
          <section className="flex flex-col gap-3" aria-label="Notes">
            <SectionTitle as="h3">Notes</SectionTitle>
            {notes.map((note, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the notes, in order; the list is only ever replaced.
              <div key={i} className="flex flex-col gap-1">
                <span className="flex items-baseline gap-2 font-semibold">
                  <NoteNumber id={note.id} />
                  {note.title}
                </span>
                <p className="whitespace-pre-line">{note.text}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    </RecipeNotesProvider>
  );
}

const stepCount = (parts: readonly RestyledPart[]) => parts.reduce((total, part) => total + part.steps.length, 0);

/** "11 steps", "11 steps · 2 to check": what a version's heading says under its name. Pure. */
export function versionLine(steps: number, findings: number): string {
  const counted = `${steps} ${steps === 1 ? "step" : "steps"}`;
  return findings === 0 ? counted : `${counted} · ${findings} to check`;
}

/** "Checked, and rewritten twice more to fix what was found." Pure. */
export function revisedLine(times: number): string {
  const count = times === 1 ? "again" : times === 2 ? "twice more" : `${times} more times`;
  return `Checked, and rewritten ${count} to fix what was found.`;
}

export type StyleCompareProps = {
  /** The recipe as it stands. */
  author: RestyledRecipe;
  authorLabel: string;
  rewrite: RestyledRecipe;
  lines: readonly string[];
  /** The same lines as the rewrite has them, in metric. */
  rewriteLines: readonly string[];
  /** What each line can be made with instead, in either version. */
  swaps?: Readonly<Record<Choice, readonly (readonly string[])[]>>;
  /** The recipe's notes, in either version. */
  notes?: Readonly<Record<Choice, readonly LeftNote[]>>;
  choice: Choice;
  findings: readonly PlacedFinding[];
  /** Why the rewrite could not be read against the original; null when it was. */
  unread?: string | null;
  /** Whether the rewrite laid the recipe out in new parts. */
  rebuilt: boolean;
  /** How many times the rewrite was sent back with what the checks found and the revision taken. */
  revised?: number;
  editing: string | null;
  onChoose: (choice: Choice) => void;
  onEdit: (key: string | null) => void;
  onDraft: (key: string, step: RestyledStep) => void;
  /** Asked to change an ingredient line of the rewrite; left out where the lines are not for changing. */
  onEditLine?: (row: number, note: string) => void;
};

/**
 * The two versions of the recipe side by side, the author's and the house
 * style's, and the one to save chosen whole by its heading. The house style's comes first on a phone, where they stack, and on the
 * right on a desktop, where the eye ends. What the check found is said on the
 * step or line it is about, and what is about no one place heads the
 * version; it never chooses for the household.
 */
export function StyleCompare(props: StyleCompareProps) {
  const {
    author,
    authorLabel,
    rewrite,
    lines,
    rewriteLines,
    swaps,
    notes,
    choice,
    findings,
    unread = null,
    rebuilt,
    revised = 0,
    editing,
    onChoose,
    onEdit,
    onDraft,
    onEditLine,
  } = props;
  const layout = useLayout();
  const name = useId();
  const sides: Choice[] = layout === "desktop" ? ["original", "rewrite"] : ["rewrite", "original"];
  return (
    <fieldset className="grid min-w-0 items-start gap-4 desktop:grid-cols-2" data-testid="style-compare" data-choice={choice}>
      <legend className="sr-only">The version to save</legend>
      {sides.map((side) => {
        const chosen = side === choice;
        const isRewrite = side === "rewrite";
        const version = isRewrite ? rewrite : author;
        const label = isRewrite ? "In your house style" : authorLabel;
        return (
          <section
            key={side}
            aria-label={label}
            data-testid={isRewrite ? "style-rewrite" : "style-original"}
            data-chosen={chosen}
            className={cn("flex min-w-0 flex-col overflow-hidden rounded-xl border-2 bg-bg-normal", chosen ? "border-border-strong" : "border-border-subtle")}
          >
            <label
              className={cn(
                "flex w-full cursor-pointer items-center gap-3 px-4 py-3 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-border-brand has-[input:focus-visible]:ring-inset",
                chosen ? "bg-bg-strong text-fg-on-strong" : "bg-bg-subtle hover:bg-bg-subtle-hovered"
              )}
            >
              <input type="radio" name={name} value={side} checked={chosen} onChange={() => onChoose(side)} className="sr-only" />
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full border-2",
                  chosen ? "border-border-brand bg-bg-brand" : "border-border-normal bg-bg-normal"
                )}
              >
                {chosen && <span className="size-2 rounded-full bg-fg-on-brand" />}
              </span>
              <span className="flex min-w-0 grow flex-col">
                <span className={cn("font-medium", !chosen && "text-fg-strong")}>{label}</span>
                <span className={cn("text-sm", chosen ? "opacity-80" : "text-fg-subtle")}>
                  {versionLine(stepCount(version.parts), isRewrite ? findings.length : 0)}
                </span>
              </span>
              <span aria-hidden="true" className={cn("shrink-0 text-sm", chosen ? "font-medium" : "text-fg-subtle")}>
                {chosen ? "Saving this" : "Use this"}
              </span>
            </label>
            <div className={cn("flex flex-col gap-4 p-4", !chosen && "text-fg-subtle")}>
              {isRewrite && (rebuilt || revised > 0) && (
                <p className="text-sm text-fg-subtle" data-testid="style-rewrite-notes">
                  {[rebuilt ? "Laid out in new parts." : "", revised > 0 ? revisedLine(revised) : ""].filter(Boolean).join(" ")}
                </p>
              )}
              {isRewrite && unread !== null && (
                <Message intent="warning" size="sm" title="Not checked against the original" data-testid="style-unread">
                  {unread} Compare the two versions before you save this one.
                </Message>
              )}
              {isRewrite &&
                findings
                  .filter(({ at }) => at === null)
                  .map((finding) => (
                    <Message key={`${finding.kind}:${finding.step}:${finding.quote}:${finding.problem}`} intent="warning" size="sm" data-testid="style-finding">
                      {findingMessage(finding)}
                    </Message>
                  ))}
              <RecipeVersion
                recipe={version}
                lines={isRewrite ? rewriteLines : lines}
                swaps={swaps?.[side]}
                notes={notes?.[side]}
                editable={isRewrite && chosen}
                editing={editing}
                findings={isRewrite ? findings : []}
                onEditLine={onEditLine}
                onEdit={onEdit}
                onDraft={onDraft}
              />
            </div>
          </section>
        );
      })}
    </fieldset>
  );
}
