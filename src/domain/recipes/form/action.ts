// The method as a form: a step is a list of actions, each one thing done, with
// what the author said about it sorted into fields. The page's words are
// printed from this (`print.ts`), so a field holds the author's facts and never
// how they are to look.
import { z } from "zod";

const nonEmpty = z.string().trim().min(1);
const text = z.string().default("");

/** The five words for a stove's heat. Any other heat is a temperature or an appliance's own setting. */
export const HEATS = ["low", "medium-low", "medium", "medium-high", "high"] as const;

export const actionNoteSchema = z.object({
  /** Drawn under its action. In words alone, a `warning` is a line of the step and every other kind goes to the supporting line. */
  kind: z.enum(["warning", "reason", "expect", "recovery", "tip", "substitution", "alternative", "storage"]),
  text: nonEmpty,
});
export type ActionNote = z.infer<typeof actionNoteSchema>;

/** What the household calls each kind of note, in the order a choice of them lists. */
export const NOTE_NAMES: Record<ActionNote["kind"], string> = {
  warning: "Warning",
  tip: "Tip",
  reason: "Why",
  expect: "What to expect",
  recovery: "If it goes wrong",
  substitution: "Use instead",
  alternative: "Another way",
  storage: "Storing it",
};

export const stepActionSchema = z.object({
  /** What is done, as one imperative clause, without the heat, the cue or the time: "Spread the beef around the wok and sear". */
  say: nonEmpty,
  /** One of `HEATS`, a temperature ("180°C") or an appliance's setting ("LOW"). Every field below is '' when the author did not say. */
  heat: text,
  /** What goes on meanwhile: "covered, stirring occasionally". */
  during: text,
  /** The cue that it is done: "until fragrant". */
  until: text,
  /** "30 seconds", "12 to 18 hours". */
  time: text,
  /** The condition for doing it at all: "if using jar paste". */
  when: text,
  /** "in 2 batches". */
  repeat: text,
  /** Whether the cook waits, and if so whether they must stay by it. */
  wait: z.enum(["none", "active", "hands-off"]).default("none"),
  /** The ingredient rows it uses; `portion` is the part of the row ("1 tbsp"), '' for all of it. */
  uses: z.array(z.object({ ingredientId: z.uuid(), portion: text })).default([]),
  notes: z.array(actionNoteSchema).default([]),
  /** The recipe's notes worth turning to at this action, by id (`noteNumbers`). Absent is none. */
  noteIds: z.array(z.uuid()).optional(),
});
/** One action of a step. A step's form is `StepAction[]`. */
export type StepAction = z.infer<typeof stepActionSchema>;
/** What the printer reads of an action: all but which rows it uses, which a restyle not saved yet names another way. */
export type ActionWords = Omit<StepAction, "uses">;
