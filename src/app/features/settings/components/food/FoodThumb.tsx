import { cn } from "@sixthshift/design-system/utils";
import { foodImageUrl } from "../../../../../lib/images";

/**
 * A food's picture at the size of a row, beside its name, so it says nothing
 * to a screen reader. A food with none keeps the space, and the names line up.
 */
export function FoodThumb({ image, className }: { image: string | null; className?: string }) {
  const src = foodImageUrl(image);
  const box = cn("block shrink-0 rounded-lg border border-border-subtle", className);
  if (src === null) return <span aria-hidden="true" className={cn(box, "border-dashed")} data-testid="food-thumb-none" />;
  // White behind it in dark too: the pictures are cut out on white.
  return <img src={src} alt="" loading="lazy" decoding="async" className={cn(box, "bg-white object-cover")} data-testid="food-thumb" />;
}
