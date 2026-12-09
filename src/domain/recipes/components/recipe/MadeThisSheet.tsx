import { DatePicker } from "@sixthshift/design-system/date-picker";
import type { ISODate } from "@sixthshift/design-system/date-time";
import { FormField } from "@sixthshift/design-system/form-field";
import { Textarea } from "@sixthshift/design-system/textarea";
import { useState } from "react";
import { SaveFooter } from "../../../../components/ui/EditSheet";
import { ImageUpload } from "../../../../components/ui/ImageUpload";
import { NumberStepper } from "../../../../components/ui/NumberStepper";
import { Sheet } from "../../../../components/ui/Sheet";
import { isValidDate } from "../../../../lib/dates";
import { todayIso } from "../../../plan/plan";
import type { TimelineEventInput } from "../../recipe";

export type MadeThisSheetContentProps = {
  /** Called with the event and the chosen photo. */
  onSave: (event: TimelineEventInput, photo: File | null) => void;
  onCancel: () => void;
  busy?: boolean;
  /** Injected so tests get a fixed default date. */
  today?: string;
  /** The stepper's starting value — the page's current scale. */
  defaultServings?: number;
  /** The comment's starting words: tonight's changes kept for this time only (decisions.md row 214). */
  defaultMessage?: string;
};

export function MadeThisSheetContent({
  onSave,
  onCancel,
  busy = false,
  today = todayIso(),
  defaultServings = 1,
  defaultMessage = "",
}: MadeThisSheetContentProps) {
  const [occurredOn, setOccurredOn] = useState(today);
  const [servings, setServings] = useState(defaultServings);
  const [message, setMessage] = useState(defaultMessage);
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!isValidDate(occurredOn)) {
      setError("Pick a date.");
      return;
    }
    onSave({ occurredOn, message: message.trim(), image: null, servings }, photo);
  };

  return (
    <>
      <Sheet.Header>
        <h2 className="text-base font-medium">Made this</h2>
      </Sheet.Header>
      <Sheet.Body>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <FormField label="Date" required feedback={error ? { message: error, intent: "danger" } : undefined}>
            {/* The design system's picker, in the provider's en-AU: typed day first, its calendar from Monday. */}
            <DatePicker
              value={isValidDate(occurredOn) ? (occurredOn as ISODate) : undefined}
              isDisabled={busy}
              onValueChange={(date) => setOccurredOn(date ?? "")}
            />
          </FormField>
          <NumberStepper label="Servings" value={servings} min={1} disabled={busy} onChange={setServings} />
          <FormField label="Comment" description="How did it go?">
            <Textarea value={message} disabled={busy} aria-label="Comment" onChange={(event) => setMessage(event.target.value)} />
          </FormField>
          <FormField label="Photo">
            <ImageUpload disabled={busy} onSelect={setPhoto} onRemove={() => setPhoto(null)} />
          </FormField>
        </form>
      </Sheet.Body>
      <SaveFooter busy={busy} onCancel={onCancel} onSave={submit} />
    </>
  );
}

export type MadeThisSheetProps = MadeThisSheetContentProps & { open: boolean };

export function MadeThisSheet({ open, ...props }: MadeThisSheetProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && props.onCancel()} size="sm" closable aria-label="Made this">
      {/* Keyed on the starting comment, so words that arrive after the first open are the ones it starts with. */}
      <MadeThisSheetContent key={props.defaultMessage ?? ""} {...props} />
    </Sheet>
  );
}
