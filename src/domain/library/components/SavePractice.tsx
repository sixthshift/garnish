import { Button } from "@sixthshift/design-system/button";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { savePracticeRecipe } from "../../../api/rpc/library";
import { toastError } from "../../../lib/toast";
import { useOnline } from "../../../lib/useOnline";

type Saved = { name: string; slug: string; already: boolean };

/**
 * A practice recipe made one of the household's (decisions.md row 236): saved
 * as an import nobody reviews is, its lines read against the household's
 * foods and units, then a link to it. One saved before is named, not saved
 * twice. Offline it waits, as every write but the shopping list's does.
 */
export function SavePractice({ slug, index, name }: { slug: string; index: number; name: string }) {
  const online = useOnline();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);

  if (saved)
    return (
      <p className="text-sm text-fg-subtle" role="status">
        {saved.already ? "Already in your recipes: " : "Saved to your recipes: "}
        <Link to="/recipes/$slug" params={{ slug: saved.slug }} className="font-medium text-fg-strong underline underline-offset-2">
          {saved.name}
        </Link>
      </p>
    );

  const save = async () => {
    setBusy(true);
    try {
      const result = await savePracticeRecipe({ data: { slug, index } });
      setSaved(result.status === "saved" ? { name: result.name, slug: result.slug, already: false } : { ...result.existing, already: true });
    } catch (error) {
      toastError(`Could not save ${name}`, error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      intent="neutral"
      size="sm"
      className="self-start"
      disabled={busy || !online}
      aria-label={`Save ${name} to my recipes`}
      onClick={save}
    >
      {busy ? "Saving…" : "Save to my recipes"}
    </Button>
  );
}
