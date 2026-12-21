import { useEffect, useRef } from "react";
import { Modal } from "../../../../components/ui/Modal";
import { CommandList } from "../../../components/command/CommandList";
import { useCommands } from "../../../components/command/useCommands";
import { Kbd, SearchIcon } from "./Kbd";

/**
 * The command bar's palette (decisions.md row 207): one box that opens a
 * recipe, puts one on a day ("ragu tue"), adds a line to the shopping list or
 * goes to a page. What was typed becomes options in `commands.ts`, and
 * `useCommands` reads the recipes and the plan they need and does what is
 * chosen, as a phone's + sheet does. The box keeps focus and the keyboard:
 * the arrows move the highlight, Enter does it, Esc (the Modal's) closes it.
 */
export function CommandPalette({ onClose, today: fixedToday }: { onClose: () => void; today?: string }) {
  const { inputProps, listProps } = useCommands({ onClose, today: fixedToday });
  const { id: listId, active } = listProps;
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => input.current?.focus(), []);

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView?.({ block: "nearest" });
  }, [listId, active]);

  return (
    <Modal
      align="top"
      aria-label="Command bar"
      onOpenChange={(open) => !open && onClose()}
      className="not-narrow:top-[11vh] not-narrow:w-[min(42.5rem,90vw)] shadow-lg"
    >
      <div className="flex items-center gap-3 border-b border-border-normal px-4 py-3.5">
        <span className="text-fg-subtle">
          <SearchIcon size={18} />
        </span>
        <input
          ref={input}
          {...inputProps}
          placeholder="Try “ragu tue”, “milk” or “plan”"
          className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-fg-subtle focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        <Kbd>Esc</Kbd>
      </div>
      <CommandList {...listProps} className="max-h-[27.5rem] overflow-y-auto p-2" />
      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border-normal bg-bg-subtle px-4 py-2.5 text-xs text-fg-subtle">
        <span>
          <Kbd>↑</Kbd> <Kbd>↓</Kbd> choose
        </span>
        <span>
          <Kbd>↵</Kbd> do it
        </span>
        <span>End with a day to plan it: “risotto wed”</span>
        <span>Anything else goes on the shopping list</span>
      </div>
    </Modal>
  );
}
