// The Style space's state: the run started on arrival, its answer, and the household's choices over it.

import { useEffect, useMemo, useRef, useState } from "react";
import { messageFrom } from "../../../../lib/errors";
import type { RestyledRecipe } from "../../restyle";
import { keepsLayout, type RestyledStep } from "../../style";
import {
  assemble,
  asWritten,
  type Choice,
  changesAnything,
  checkChoices,
  findingsOf,
  linesOf,
  type StepEdits,
  type StyleAnswer,
  type StyleSource,
} from "./styleSession";

export type UseStyleSpaceOptions = {
  /** The recipe as it stands: a saved one, or an import before it is saved. */
  recipe: StyleSource;
  /** One restyle over that recipe. */
  run: () => Promise<StyleAnswer>;
};

export function useStyleSpace({ recipe, run }: UseStyleSpaceOptions) {
  const [answer, setAnswer] = useState<StyleAnswer | null>(null);
  // Always from the rewrite: what the check found is shown with it for the household to weigh, and never quietly puts the
  // recipe as written in its place.
  const [chosen, setChosen] = useState<Choice>("rewrite");
  const [edits, setEdits] = useState<StepEdits>({});
  const [running, setRunning] = useState(true);
  /** When the run began, for the wait's count. */
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const live = useRef(true);

  const start = async () => {
    setRunning(true);
    setStartedAt(Date.now());
    setError(null);
    setEditing(null);
    try {
      const next = await run();
      if (!live.current) return;
      setAnswer(next);
      setChosen("rewrite");
      setEdits({});
    } catch (cause) {
      if (live.current) setError(messageFrom(cause));
    } finally {
      if (live.current) setRunning(false);
    }
  };

  // The run starts on arrival: the space is where the rewrite is looked at, so there is nothing to press first.
  // biome-ignore lint/correctness/useExhaustiveDependencies: arriving is the trigger; the run is fixed for the life of the space.
  useEffect(() => {
    live.current = true;
    void start();
    return () => {
      live.current = false;
    };
  }, []);

  const author = useMemo(() => asWritten(recipe), [recipe]);
  const lines = useMemo(() => linesOf(recipe.parts), [recipe]);
  // The rewrite as it would be saved, edited steps and all: what is drawn, checked and written is this one value.
  const rewrite: RestyledRecipe | null = useMemo(() => (answer ? assemble(recipe, answer, edits) : null), [recipe, answer, edits]);
  const check = useMemo(() => (answer && rewrite ? checkChoices(answer, rewrite) : null), [answer, rewrite]);
  const changed = rewrite !== null && changesAnything(recipe, rewrite);

  return {
    author,
    rewrite,
    /** The recipe's ingredient lines, which both versions name by number. */
    lines,
    /** The check over the rewrite as it now stands. */
    check,
    /** What it found, worded for the card. */
    findings: check ? findingsOf(check) : [],
    /** Whether the rewrite laid the recipe out afresh, in new parts. */
    rebuilt: answer !== null && !keepsLayout(recipe.parts, answer.parts),
    /** How many times the rewrite was sent back with what the checks found and the revision taken; 0 when never. */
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
  };
}
