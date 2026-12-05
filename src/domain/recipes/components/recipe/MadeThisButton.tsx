import { Button } from "@sixthshift/design-system/button";
import { toast } from "@sixthshift/design-system/overlay";
import { useState } from "react";
import { createTimelineEvent } from "../../../../api/rpc/timeline";
import { formatDateStamp } from "../../../../lib/dates";
import { uploadTimelineImage } from "../../../../lib/images";
import { useMutate } from "../../../../lib/mutate";
import { toastError } from "../../../../lib/toast";
import type { Recipe, TimelineEvent, TimelineEventInput } from "../../recipe";
import { MadeThisSheet } from "./MadeThisSheet";
import { CookPhotoError, saveCookAndClear } from "./saveCook";

export type MadeThisButtonProps = {
  recipe: Pick<Recipe, "id" | "name" | "recipeServings">;
  /** The comment the sheet starts with. */
  defaultMessage?: string;
};

/** Opens the sheet, logs the cook and uploads the photo, if one was given. */
export function MadeThisButton({ recipe, defaultMessage }: MadeThisButtonProps) {
  const mutate = useMutate();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  // The cook an attempt logged before its photo failed: Save again uploads the photo onto it, not a second cook.
  const [logged, setLogged] = useState<TimelineEvent | null>(null);

  const close = () => {
    setOpen(false);
    setLogged(null);
  };

  const save = async (input: TimelineEventInput, photo: File | null) => {
    setSaving(true);
    try {
      const event = await mutate(() =>
        saveCookAndClear(
          { recipeId: recipe.id, event: input, photo, logged },
          {
            createEvent: (recipeId, created) => createTimelineEvent({ data: { recipeId, event: created } }),
            uploadPhoto: uploadTimelineImage,
          }
        )
      );
      toast({ intent: "success", title: "Cook logged", children: formatDateStamp(event.occurredOn) });
      close();
    } catch (error) {
      if (error instanceof CookPhotoError) {
        setLogged(error.event);
        toastError("The cook is logged, but the photo did not upload", error);
      } else toastError("Could not log this cook", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Button type="button" variant="outline" intent="neutral" size="sm" data-testid="made-this" onClick={() => setOpen(true)}>
        Made this
      </Button>
      <MadeThisSheet
        open={open}
        busy={saving}
        onCancel={close}
        onSave={(input, photo) => void save(input, photo)}
        defaultServings={recipe.recipeServings > 0 ? Number(recipe.recipeServings.toFixed(2)) : 1}
        defaultMessage={defaultMessage}
      />
    </>
  );
}
