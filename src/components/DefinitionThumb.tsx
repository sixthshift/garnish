import { cn } from "@sixthshift/design-system/utils";
import { definitionImageUrl } from "../lib/images";

/**
 * A definition's picture at the size of a row, beside its name, so it says nothing
 * to a screen reader. A definition with none keeps the space, and the names line
 * up: `gap` draws that space as an empty frame, where a missing picture is
 * something to fill in, and is left blank otherwise.
 */
export function DefinitionThumb({ image, gap = false, className }: { image: string | null | undefined; gap?: boolean; className?: string }) {
  const src = definitionImageUrl(image);
  if (src === null)
    return (
      <span
        aria-hidden="true"
        className={cn("block shrink-0 rounded-lg", gap && "border border-border-subtle border-dashed", className)}
        data-testid="definition-thumb-none"
      />
    );
  // White behind it in dark too: the pictures are cut out on white. Not draggable, so a swipe that starts on it is the row's.
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn("block shrink-0 rounded-lg border border-border-subtle bg-white object-cover", className)}
      data-testid="definition-thumb"
    />
  );
}
