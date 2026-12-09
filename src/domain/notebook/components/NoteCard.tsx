import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import { Menu, MenuItem } from "../../../components/ui/Menu";
import { formatDateStamp } from "../../../lib/dates";
import { type Note, noteParts } from "../notebook";

/** A short name for a note, for its buttons' accessible names: its first line, cut at 40 characters. Pure. */
export function noteName(text: string): string {
  const first = text.split("\n")[0]!.trim();
  return first.length > 40 ? `${first.slice(0, 39)}…` : first;
}

/**
 * One note: its text, lines kept and web addresses drawn as links, the day it
 * was first written, and a menu to edit or delete it. A tap anywhere on it
 * edits it: the Edit button is stretched over the card, under its links and
 * its menu, so a link still opens its page and the menu still opens.
 */
export function NoteCard({ note, onEdit, onDelete, className }: { note: Note; onEdit: () => void; onDelete: () => void; className?: string }) {
  const name = noteName(note.text);
  return (
    <article className={cn("relative flex items-start gap-2 rounded-lg border border-border-normal bg-bg-normal p-3", className)} data-testid="note">
      <button type="button" className="absolute inset-0 cursor-pointer rounded-lg outline-offset-2" aria-label={`Edit note: ${name}`} onClick={onEdit} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="whitespace-pre-wrap break-words text-base">
          {noteParts(note.text).map((part) =>
            part.href ? (
              // Above the stretched Edit button, so a tap on the address opens it.
              <a key={part.at} href={part.href} target="_blank" rel="noreferrer" className="relative break-all underline underline-offset-2">
                {part.text}
              </a>
            ) : (
              <span key={part.at}>{part.text}</span>
            )
          )}
        </p>
        <Muted as="p" className="text-xs">
          {formatDateStamp(note.createdAt)}
        </Muted>
      </div>
      <div className="relative shrink-0">
        <Menu label={`Actions for ${name}`} iconOnly ghost>
          <MenuItem onSelect={onEdit}>Edit note</MenuItem>
          <MenuItem intent="danger" onSelect={onDelete}>
            Delete note
          </MenuItem>
        </Menu>
      </div>
    </article>
  );
}
