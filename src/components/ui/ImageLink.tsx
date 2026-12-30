import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Popover } from "@sixthshift/design-system/popover";
import { TextInput } from "@sixthshift/design-system/text-input";
import { useRef, useState } from "react";
import { messageFrom } from "../../lib/errors";

export type ImageLinkProps = {
  /** The image at an address, as a file; rejects with a message to show. */
  fetchImage: (url: string) => Promise<File>;
  onSelect: (file: File) => void;
  disabled?: boolean;
  /** The opening button's, so it matches the ones beside it. */
  className?: string;
};

/**
 * An image by its address: a button that opens one field. Pasting a link gets
 * the image at once; a typed one waits for Enter or the button. It stays open
 * with the reason when the link is no good, and closing it calls the wait off.
 *
 * Not a `form`: a submit in here would reach the form the image belongs to,
 * since React's events pass through the popover's portal.
 */
export function ImageLink({ fetchImage, onSelect, disabled, className }: ImageLinkProps) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Which ask is the current one: an answer to any other is let go.
  const asked = useRef(0);

  const change = (next: boolean) => {
    asked.current += 1;
    setOpen(next);
    setUrl("");
    setBusy(false);
    setError(null);
  };

  const use = async (address: string) => {
    if (busy || address.trim() === "") return;
    asked.current += 1;
    const ask = asked.current;
    setBusy(true);
    setError(null);
    try {
      const file = await fetchImage(address.trim());
      if (ask !== asked.current) return;
      onSelect(file);
      change(false);
    } catch (cause) {
      if (ask !== asked.current) return;
      setError(messageFrom(cause));
      setBusy(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={change} placement="bottom-end">
      <Popover.Trigger asChild>
        <Button type="button" variant="outline" intent="neutral" size="sm" disabled={disabled} className={className}>
          Use a link
        </Button>
      </Popover.Trigger>
      <Popover.Body className="flex w-80 max-w-[calc(100vw-1.5rem)] flex-col gap-3 p-4" aria-label="Use an image from a link">
        <FormField
          label="Image link"
          description="The address of the image itself, not the page it's on"
          feedback={error === null ? undefined : { message: `Couldn't use that link: ${error}`, intent: "danger" }}
        >
          <TextInput
            type="url"
            inputMode="url"
            placeholder="https://"
            autoComplete="off"
            autoFocus
            value={url}
            readOnly={busy}
            onChange={(event) => setUrl(event.target.value)}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text").trim();
              if (busy || url !== "" || !/^(https?:\/\/|data:image\/)\S+$/i.test(pasted)) return;
              event.preventDefault();
              setUrl(pasted);
              void use(pasted);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              void use(url);
            }}
          />
        </FormField>
        <Button type="button" intent="brand" size="sm" className="self-end" disabled={busy || url.trim() === ""} onClick={() => void use(url)}>
          {busy ? "Getting image…" : "Use image"}
        </Button>
      </Popover.Body>
    </Popover>
  );
}
