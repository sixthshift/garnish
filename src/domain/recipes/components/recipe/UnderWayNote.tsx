import { Message } from "@sixthshift/design-system/message";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { recipeUnderWay } from "../../../../api/rpc/ai";

/** What the model is doing to a saved recipe: reading an assistant's import whole, or putting a method in the form, the second time over an edit. */
export type UnderWay = "reading" | "styling" | "refilling";

/** How often the page asks whether the model has finished. */
export const ASK_EVERY_MS = 4000;

const SAID: Record<UnderWay, { title: string; text: string }> = {
  reading: {
    title: "Still being read",
    text: "This is the page’s own wording. The finished recipe replaces it here in a few minutes. Anything you change now is kept.",
  },
  styling: { title: "The steps are being laid out", text: "They change here when that is done. Anything you change now is kept." },
  refilling: { title: "The steps are being laid out again", text: "They change here when that is done. Anything you change now is kept." },
};

/** Whether something is open over the page that a reload under it would close, with what was typed in it. */
const busyOver = () => document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]') !== null;

/**
 * Above a recipe an assistant has just saved, while the model still works on
 * it: why it looks rough. It asks every few seconds, and when the work is over
 * the page is read again, once nothing is open over it.
 */
export function UnderWayNote({ recipeId, initial }: { recipeId: string; initial: UnderWay }) {
  const router = useRouter();
  const [now, setNow] = useState<UnderWay>(initial);
  useEffect(() => {
    let timer: number;
    let left = false;
    const ask = async () => {
      // A failed ask says nothing: the next one may.
      const state = await recipeUnderWay({ data: { id: recipeId } }).catch(() => undefined);
      if (left) return;
      if (state) setNow(state);
      if (state === null && !busyOver()) await router.invalidate();
      if (!left) timer = window.setTimeout(ask, ASK_EVERY_MS);
    };
    timer = window.setTimeout(ask, ASK_EVERY_MS);
    return () => {
      left = true;
      window.clearTimeout(timer);
    };
  }, [recipeId, router]);
  const { title, text } = SAID[now];
  return (
    <Message intent="neutral" title={title} role="status" data-testid="under-way" data-print="hide">
      {text}
    </Message>
  );
}
