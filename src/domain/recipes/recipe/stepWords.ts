// A step's words have one home. A step with actions has none of its own: its
// text and supporting line are printed from the actions whenever the recipe is
// read (`printedWords`) and are never stored beside them (`storedWords`).
import { printStep, type StepAction } from "../form";

/** A step's words and the actions they may be printed from. */
export type StepWords = { text: string; summary: string; actions: StepAction[] | null };

/**
 * What a save keeps of a step. The words as the actions print them, or no
 * words at all, are nobody's edit: the actions are kept and the words are ''.
 * Any other words were typed by someone who saw the print and changed it, so
 * they win and the actions go, and the step is in words until it is
 * standardised again. An empty list of actions says nothing and is none. Pure.
 */
export function storedWords({ text, summary, actions }: StepWords): StepWords {
  if (actions === null || actions.length === 0) return { text, summary, actions: null };
  const print = printStep(actions);
  const untouched = (text === "" && summary === "") || (text === print.text && summary === print.summary);
  return untouched ? { text: "", summary: "", actions } : { text, summary, actions: null };
}

/** A stored step as it is read: one with actions gets the words they print, any other is as it was. Pure. */
export function printedWords<T extends { text: string; summary: string; actions?: StepAction[] | null }>(step: T): T {
  return step.actions ? { ...step, ...printStep(step.actions) } : step;
}
