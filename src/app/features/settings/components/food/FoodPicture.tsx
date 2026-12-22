import { Button } from "@sixthshift/design-system/button";
import { toast } from "@sixthshift/design-system/overlay";
import { useRef, useState } from "react";
import { updateFood } from "../../../../../api/rpc/foods";
import type { FoodRow } from "../../../../../domain/recipes/reference";
import { foodImageUrl, uploadFoodImage } from "../../../../../lib/images";
import { useMutate } from "../../../../../lib/mutate";
import { toastError } from "../../../../../lib/toast";

/**
 * What the food looks like, to know it in the shop, with a way to put a photo
 * of the household's own in its place or take it off. Saves at once, as the
 * other quick fields do.
 */
export function FoodPicture({ food }: { food: Pick<FoodRow, "id" | "name" | "image"> }) {
  const mutate = useMutate();
  const [busy, setBusy] = useState(false);
  // A replaced picture keeps its address, so each upload asks for it afresh.
  const [uploads, setUploads] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const src = foodImageUrl(food.image);

  const run = async (what: string, write: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await mutate(write);
      toast({ intent: "success", title: `${food.name} saved` });
    } catch (error) {
      toastError(what, error);
    } finally {
      setBusy(false);
    }
  };
  const upload = (file: File | undefined) => {
    if (file === undefined) return;
    void run("Could not save the picture", async () => {
      await uploadFoodImage(food.id, file);
      setUploads((n) => n + 1);
    });
  };

  return (
    <div className="flex items-center gap-4" data-testid="food-picture">
      {src !== null && (
        <img
          src={uploads === 0 ? src : `${src}?v=${uploads}`}
          alt={food.name}
          className="size-32 shrink-0 rounded-xl border border-border-subtle bg-white object-cover"
        />
      )}
      <div className="flex flex-col items-start gap-2">
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-label={`Photo of ${food.name}`}
          onChange={(event) => {
            upload(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <Button type="button" variant="outline" intent="neutral" size="sm" disabled={busy} onClick={() => input.current?.click()}>
          {src === null ? "Add a picture" : "Use my own photo"}
        </Button>
        {src !== null && (
          <Button
            type="button"
            variant="ghost"
            intent="neutral"
            size="sm"
            disabled={busy}
            onClick={() => void run("Could not take the picture off", () => updateFood({ data: { id: food.id, image: null } }))}
          >
            Remove picture
          </Button>
        )}
      </div>
    </div>
  );
}
