import { Button } from "@sixthshift/design-system/button";
import { Textarea } from "@sixthshift/design-system/textarea";
import { ReorderList } from "../../../../components/ui/ReorderList";
import { focusNamed, rowEnter, rowFieldName } from "../../../../lib/rowKeys";
import { useRowKeys } from "../../../../lib/ui/useRowKeys";
import { EditorSectionHeader } from "./EditorSectionHeader";

export type LinesEditorProps = {
  heading: string;
  /** The draft's field, and the prefix of each box's name: "equipment". */
  path: string;
  /** What one line is, for its controls' names: "equipment item". */
  itemName: string;
  addLabel: string;
  placeholder: string;
  lines: readonly string[];
  onChange: (lines: string[]) => void;
  disabled?: boolean;
};

/** A recipe's list of plain lines, its equipment or how it keeps: a box a line. Only its heading and button until it has one; a line left blank is not saved. */
export function LinesEditor({ heading, path, itemName, addLabel, placeholder, lines, onChange, disabled }: LinesEditorProps) {
  const rows = useRowKeys(lines.length);
  const items = lines.map((text, i) => ({ key: rows.keys[i]!, text }));
  const add = () => {
    onChange([...lines, ""]);
    focusNamed(rowFieldName(path, lines.length, "text"));
  };
  return (
    <section className="flex flex-col gap-2" aria-label={heading} data-lines={path}>
      <EditorSectionHeader
        actions={
          <Button type="button" variant="ghost" intent="neutral" size="sm" disabled={disabled} onClick={add}>
            {addLabel}
          </Button>
        }
      >
        {heading}
      </EditorSectionHeader>
      {items.length > 0 && (
        <ReorderList
          items={items}
          keyOf={(item) => item.key}
          itemName={itemName}
          onReorder={(next) => {
            rows.set(next.map((item) => item.key));
            onChange(next.map((item) => item.text));
          }}
          onRemove={(_, index) => {
            rows.remove(index);
            onChange(lines.filter((_line, i) => i !== index));
          }}
          renderItem={(item, index) => (
            <Textarea
              // A box as tall as its line, which may be a sentence; a line break in it would be a second line.
              rows={1}
              className="field-sizing-content min-h-9 resize-none"
              name={rowFieldName(path, index, "text")}
              aria-label={`${itemName.charAt(0).toUpperCase()}${itemName.slice(1)} ${index + 1}`}
              placeholder={placeholder}
              value={item.text}
              disabled={disabled}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                event.preventDefault();
                if (rowEnter(index, lines.length) === "append") add();
                else focusNamed(rowFieldName(path, index + 1, "text"));
              }}
              onChange={(event) => onChange(lines.map((line, i) => (i === index ? event.target.value.replace(/\s*\n\s*/g, " ") : line)))}
            />
          )}
        />
      )}
    </section>
  );
}
