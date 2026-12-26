// The Style space's state: the run started on arrival, its answer, and the household's choices over it.

import { useEffect, useMemo, useRef, useState } from "react";
import { messageFrom } from "../../../../lib/errors";
import { keepsLayout, type RestyledRecipe, type RestyledStep } from "../../style";
import {
  assemble,
  asWritten,
  type Choice,
  changesAnything,
  findingsLeft,
  inPageWords,
  linesChanged,
  linesOf,
  type StepEdits,
  type StyleAnswer,
  type StyleSource,
  sameNotes,
  swapsOf,
  withChangedNotes,
} from "./styleSession";

export type UseStyleSpaceOptions = {
  /** The recipe as it stands: a saved one, or an import before it is saved. */
  recipe: StyleSource;
  /** The same recipe with its ingredient lines and its notes as changed since the form was filled; `recipe` when none were. The author's side keeps its lines. */
  corrected?: StyleSource;
  /** Whether the recipe was just read from a page, so that beside the rewrite its lines are the page's own words. */
  fromPage?: boolean;
  /** One restyle over that recipe. Its signal aborts when the space is left. */
  run: (left: AbortSignal) => Promise<StyleAnswer>;
  /** Start with nothing run. */
  idle?: boolean;
  /** Told that Skip ended the wait. */
  onSkip?: () => void;
  /** What was edited and chosen here before, over the same answer: the space opens on it. */
  resume?: StyleChoices;
  /** Told what is edited and chosen, for a return to it. */
  onChoices?: (choices: StyleChoices) => void;
};

/** What the household did to the rewrite: the steps it edited, and which version it is keeping. */
export type StyleChoices = { edits: StepEdits; chosen: Choice };

export function useStyleSpace({ recipe, corrected = recipe, fromPage = false, run, idle = false, onSkip, resume, onChoices }: UseStyleSpaceOptions) {
  const [answer, setAnswer] = useState<StyleAnswer | null>(null);
  // Always from the rewrite: what the reading found is shown with it for the household to weigh, and never quietly puts the
  // recipe as written in its place.
  const [chosen, setChosen] = useState<Choice>(resume?.chosen ?? "rewrite");
  const [edits, setEdits] = useState<StepEdits>(resume?.edits ?? {});
  const [running, setRunning] = useState(!idle);
  /** When the run began, for the wait's count. */
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  // The run whose answer is wanted: one skipped, left or replaced lands on nothing.
  const wanted = useRef(0);
  const leaving = useRef<AbortController | null>(null);

  const start = async (first = false) => {
    const mine = ++wanted.current;
    leaving.current?.abort();
    leaving.current = new AbortController();
    const { signal } = leaving.current;
    setRunning(true);
    setStartedAt(Date.now());
    setError(null);
    setEditing(null);
    try {
      const next = await run(signal);
      if (mine !== wanted.current) return;
      setAnswer(next);
      if (first) return;
      setChosen("rewrite");
      setEdits({});
    } catch (cause) {
      if (mine === wanted.current) setError(messageFrom(cause));
    } finally {
      if (mine === wanted.current) setRunning(false);
    }
  };

  // The run starts on arrival: the space is where the rewrite is looked at, so there is nothing to press first.
  // biome-ignore lint/correctness/useExhaustiveDependencies: arriving is the trigger; the run is fixed for the life of the space.
  useEffect(() => {
    if (!idle) void start(true);
    return () => {
      wanted.current += 1;
      leaving.current?.abort();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: told of a change to the choices, whatever the listener is.
  useEffect(() => onChoices?.({ edits, chosen }), [edits, chosen]);

  const author = useMemo(() => asWritten(recipe), [recipe]);
  const lines = useMemo(() => linesOf(recipe.parts), [recipe]);
  const beside = useMemo(() => (fromPage ? inPageWords(author, recipe.parts, lines) : { author, lines }), [fromPage, author, recipe, lines]);
  const rewriteLines = useMemo(() => linesOf(corrected.parts, "rewrite"), [corrected]);
  // Beside an import's rewrite the page's own words say what can be used instead.
  const swaps = useMemo(
    () => ({ original: fromPage ? [] : swapsOf(recipe.parts), rewrite: swapsOf(corrected.parts, "rewrite") }),
    [fromPage, recipe, corrected]
  );
  const linesEdited = useMemo(() => linesChanged(recipe.parts, corrected.parts), [recipe, corrected]);
  // Notes the household has changed since are kept as they left them, not as the reading shared them out.
  const sorted = useMemo(() => (answer && !sameNotes(recipe.notes, corrected.notes) ? { ...answer, notes: undefined } : answer), [answer, recipe, corrected]);
  // The rewrite as it would be saved, edited steps and all: what is drawn and written is this one value.
  const rewrite: RestyledRecipe | null = useMemo(
    () => (sorted ? assemble(recipe, withChangedNotes(sorted, corrected.parts, linesEdited), edits) : null),
    [recipe, corrected, linesEdited, sorted, edits]
  );
  const changed = rewrite !== null && (linesEdited.size > 0 || changesAnything(recipe, rewrite));

  return {
    author,
    rewrite,
    /** The recipe's ingredient lines, which both versions name by number, and as the rewrite has them, in metric. */
    lines,
    rewriteLines,
    /** What each line can be made with instead, in either version. */
    swaps,
    /** The recipe's notes in either version. A saved recipe's stay as they are whichever is chosen, so they are not shown. */
    notes: { original: fromPage ? (corrected.notes ?? []) : [], rewrite: fromPage ? (rewrite?.notes ?? corrected.notes ?? []) : [] },
    /** The author's version as it is shown beside the rewrite. */
    beside,
    /** What a second reading found in the rewrite and no edit has answered. */
    findings: answer ? findingsLeft(answer, edits, linesEdited) : [],
    /** Why the rewrite was not read against the original; null when it was. */
    unread: answer?.check.unread ?? null,
    /** Whether the rewrite laid the recipe out afresh, in new parts. */
    rebuilt: answer !== null && !keepsLayout(recipe.parts, answer.parts),
    /** How many times the rewrite was sent back with what was found and the revision taken; 0 when never. */
    revised: answer?.revisions?.filter((revision) => revision.taken).length ?? 0,
    /** Whether the rewrite says anything the recipe as it stands does not. */
    changed,
    /** Which version Save keeps: the house style only where there is one that says something new and it is the one chosen. */
    choice: changed ? chosen : ("original" as Choice),
    running,
    startedAt,
    error,
    editing,
    setEditing,
    choose: setChosen,
    editStep: (key: string, step: RestyledStep) => setEdits((current) => ({ ...current, [key]: step })),
    runAgain: () => void start(),
    /** Stop waiting: the recipe as written is shown, and an answer that lands later changes nothing. */
    skip: () => {
      wanted.current += 1;
      onSkip?.();
      setRunning(false);
    },
  };
}
