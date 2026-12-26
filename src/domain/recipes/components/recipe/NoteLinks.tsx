import { Checkbox } from "@sixthshift/design-system/checkbox";
import { Popover } from "@sixthshift/design-system/popover";
import { cn } from "@sixthshift/design-system/utils";
import { createContext, type ReactNode, useContext, useId, useMemo, useState } from "react";
import { Sheet } from "../../../../components/ui/Sheet";
import { useLayout } from "../../../../lib/useLayout";
import { noteNumbers } from "../../recipe";

// The notes an ingredient or a line of a step points at. A small number stands
// where the note matters and again beside the note itself; the number is also a
// button that opens the note there, so the cook does not lose their place.

type LinkedNote = { id?: string; title?: string; text?: string };
type NotesValue = { notes: readonly LinkedNote[]; numbers: ReadonlyMap<string, number> };

const NONE: NotesValue = { notes: [], numbers: new Map() };
const NotesContext = createContext<NotesValue>(NONE);

/** The recipe whose notes are pointed at inside it. Without it, nothing shows a number and no line offers a note to point at. */
export function RecipeNotesProvider({
  recipe,
  children,
}: {
  recipe: Parameters<typeof noteNumbers>[0] & { notes: readonly LinkedNote[] };
  children: ReactNode;
}) {
  const value = useMemo(() => ({ notes: recipe.notes, numbers: noteNumbers(recipe) }), [recipe]);
  return <NotesContext value={value}>{children}</NotesContext>;
}

/** The notes `noteIds` name, each once, in their number's order. */
function useLinked(noteIds: readonly string[] | undefined) {
  const { notes, numbers } = useContext(NotesContext);
  return notes.flatMap((note) => (note.id !== undefined && noteIds?.includes(note.id) ? [{ ...note, id: note.id, number: numbers.get(note.id) ?? 0 }] : []));
}

/** What a list of notes calls one: its title, or how it starts. Pure. */
export function noteName({ title = "", text = "" }: LinkedNote): string {
  if (title.trim() !== "") return title.trim();
  const words = text.trim().replace(/\s+/g, " ");
  return words.length > 40 ? `${words.slice(0, 40).trimEnd()}…` : words || "Empty note";
}

const DISC = "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-bg-subtle-pressed px-1 text-xs font-semibold text-fg-normal tabular-nums";

/** The numbers of the notes at the end of a line, as words of it: they do nothing, so they may stand inside a button. */
export function NoteMarks({ noteIds }: { noteIds?: readonly string[] }) {
  return useLinked(noteIds).map(({ id, number }) => (
    <span key={id} data-testid="note-mark">
      <span className="sr-only"> (note {number})</span>
      <sup aria-hidden="true" className="ml-0.5 text-xs font-semibold text-fg-subtle tabular-nums">
        {number}
      </sup>
    </span>
  ));
}

/** The number beside the note itself; nothing for one that nothing points at. */
export function NoteNumber({ id, className }: { id: string | undefined; className?: string }) {
  const number = useContext(NotesContext).numbers.get(id ?? "");
  if (number === undefined) return null;
  return (
    <span className={cn(DISC, "shrink-0", className)} data-testid="note-number">
      <span className="sr-only">Note </span>
      {number}
    </span>
  );
}

/** A button for each note pointed at, which opens it there. `named` says the note's title beside its number. */
export function NoteButtons({ noteIds, named = false, className }: { noteIds?: readonly string[]; named?: boolean; className?: string }) {
  const linked = useLinked(noteIds);
  if (linked.length === 0) return null;
  return (
    <span className={cn("flex flex-wrap gap-1", className)} data-testid="note-links">
      {linked.map((note) => (
        <NoteButton key={note.id} note={note} named={named} />
      ))}
    </span>
  );
}

function NoteButton({ note, named }: { note: LinkedNote & { number: number }; named: boolean }) {
  const desktop = useLayout() === "desktop";
  const [open, setOpen] = useState(false);
  const { number, title = "", text = "" } = note;
  const heading = title.trim() || `Note ${number}`;
  const trigger = (
    <button
      type="button"
      className="flex max-w-full items-center justify-center gap-1.5 rounded-full text-left text-sm text-fg-subtle hover:text-fg-normal focus-visible:outline-2 focus-visible:outline-border-brand pointer-coarse:min-h-11 pointer-coarse:min-w-11"
      aria-label={`Note ${number}: ${noteName(note)}`}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={desktop ? undefined : () => setOpen(true)}
    >
      <span className={DISC}>{number}</span>
      {named && <span className="min-w-0 truncate">{noteName(note)}</span>}
    </button>
  );
  if (desktop)
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>{trigger}</Popover.Trigger>
        <Popover.Body className="flex max-w-80 flex-col gap-1 p-4 text-sm" aria-label={heading}>
          <p className="font-semibold text-fg-strong">{heading}</p>
          <p className="whitespace-pre-line">{text}</p>
        </Popover.Body>
      </Popover>
    );
  return (
    <>
      {trigger}
      <Sheet open={open} onOpenChange={setOpen} size="sm" closable aria-label={heading}>
        <Sheet.Header>
          <h2 className="text-base font-medium">{heading}</h2>
        </Sheet.Header>
        <Sheet.Body>
          <p className="whitespace-pre-line">{text}</p>
        </Sheet.Body>
      </Sheet>
    </>
  );
}

/** Which of the recipe's notes a line points at, ticked from the list of them. Nothing while the recipe has no notes. */
export function NotePicker({
  noteIds = [],
  onChange,
  disabled,
}: {
  noteIds?: readonly string[];
  onChange: (noteIds: string[] | undefined) => void;
  disabled?: boolean;
}) {
  const heading = useId();
  const { notes } = useContext(NotesContext);
  if (notes.length === 0) return null;
  const toggle = (id: string, on: boolean) => {
    const next = on ? [...noteIds, id] : noteIds.filter((own) => own !== id);
    onChange(next.length === 0 ? undefined : next);
  };
  return (
    <fieldset className="flex flex-col gap-1" aria-labelledby={heading} data-testid="note-picker">
      <span id={heading} className="text-sm font-medium">
        Points to a note
      </span>
      {notes.map((note) =>
        note.id === undefined ? null : (
          <Checkbox
            key={note.id}
            label={noteName(note)}
            labelClassName="pointer-coarse:min-h-11"
            checked={noteIds.includes(note.id)}
            disabled={disabled}
            onCheckedChange={(on) => toggle(note.id!, on)}
          />
        )
      )}
    </fieldset>
  );
}
