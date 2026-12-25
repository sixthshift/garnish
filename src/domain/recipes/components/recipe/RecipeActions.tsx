import { toast } from "@sixthshift/design-system/overlay";
import { cn } from "@sixthshift/design-system/utils";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { definitionForRecipe } from "../../../../api/rpc/ingredientDefinitions";
import { deleteRecipe, duplicateRecipe } from "../../../../api/rpc/recipes";
import { ConfirmDialog } from "../../../../components/ui/ConfirmDialog";
import { Menu } from "../../../../components/ui/Menu";
import { writeClipboard } from "../../../../lib/clipboard";
import { saveFile } from "../../../../lib/download";
import { useMutate } from "../../../../lib/mutate";
import { toastError } from "../../../../lib/toast";
import { useBackStack } from "../../../../lib/useBackStack";
import { ingredientsText, type Recipe, recipeExport, recipeUrl, toCooklang } from "../../recipe";
import { PlanPopover, usePlanTo } from "./PlanPopover";
import { useQuickEditContext } from "./QuickEditContext";

export type RecipeActionsProps = {
  recipe: Recipe;
  /** Whether a model is configured. Without one, Restyle steps is not offered. */
  aiAvailable?: boolean;
  /** On the menu's box: a phone's recipe page draws the trigger round over the photo. */
  className?: string;
};

export function RecipeActions({ recipe, aiAvailable = false, className }: RecipeActionsProps) {
  const navigate = useNavigate();
  const { returnTo } = useBackStack();
  const mutate = useMutate();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [planning, setPlanning] = useState(false);
  // Fixing lines shows every row's quick edit; on a touch screen it is the way to them. Only inside the page's provider.
  const quickEdit = useQuickEditContext();

  const copy = async (text: string, what: string) => {
    if (text.trim() === "") {
      toast({ intent: "warning", title: "Nothing to copy" });
      return;
    }
    if (await writeClipboard(text)) toast({ intent: "success", title: `${what} copied` });
    else toast({ intent: "danger", title: `Could not copy ${what.toLowerCase()}` });
  };

  const copyLink = () => {
    const origin = (globalThis as { location?: { origin?: string } }).location?.origin ?? "";
    void copy(recipeUrl(origin, recipe.slug), "Link");
  };

  /** The recipe's export from the server (`/api/recipes/<slug>.json` or `.cook`), saved as a file. */
  const download = (format: "json" | "cook") => {
    const { url, fileName } = recipeExport(recipe.slug, format);
    saveFile(url, fileName);
  };

  const duplicate = async () => {
    try {
      const copyOfRecipe = await mutate(() => duplicateRecipe({ data: { id: recipe.id } }));
      toast({ intent: "success", title: `${copyOfRecipe.name} created` });
      await navigate({ to: "/recipes/$slug", params: { slug: copyOfRecipe.slug } });
    } catch (error) {
      toastError("Could not duplicate recipe", error);
    }
  };

  const makeDefinition = async () => {
    try {
      const definition = await mutate(() => definitionForRecipe({ data: { recipeId: recipe.id } }));
      toast({ intent: "success", title: `${definition.name} is now an ingredient`, children: "Add it to another recipe's ingredients to link back here." });
    } catch (error) {
      toastError("Could not make this an ingredient", error);
    }
  };

  const planTo = usePlanTo(recipe, () => setPlanning(false));

  const remove = async () => {
    setDeleting(true);
    try {
      await mutate(() => deleteRecipe({ data: { id: recipe.id } }));
      toast({ intent: "success", title: `${recipe.name} deleted` });
      // Back to the list if that is where it was opened from, else in its place: never back onto the deleted recipe.
      await returnTo({ to: "/recipes" });
    } catch (error) {
      toastError("Could not delete recipe", error);
      setDeleting(false);
    }
  };

  return (
    <>
      <div className={cn("relative inline-block", className)}>
        <Menu label="Recipe actions" iconOnly>
          <Menu.Item onSelect={() => void duplicate()}>Duplicate</Menu.Item>
          <Menu.Item onSelect={() => void makeDefinition()}>Make this an ingredient</Menu.Item>
          <Menu.Item onSelect={() => setPlanning(true)}>Plan</Menu.Item>
          {quickEdit !== null && (
            <Menu.Item onSelect={() => quickEdit.setFixing(!quickEdit.fixing)}>{quickEdit.fixing ? "Done fixing" : "Fix a line"}</Menu.Item>
          )}
          {(aiAvailable || recipe.restyledAt !== null) && (
            <Menu.Item onSelect={() => void navigate({ to: "/recipes/$slug/style", params: { slug: recipe.slug } })}>
              {aiAvailable ? "Restyle steps" : "Restore original steps"}
            </Menu.Item>
          )}
          <Menu.Item onSelect={copyLink}>Copy link</Menu.Item>
          <Menu.Item onSelect={() => void copy(ingredientsText(recipe), "Ingredients")}>Copy ingredients</Menu.Item>
          <Menu.Item onSelect={() => void copy(toCooklang(recipe), "Cooklang")}>Copy as Cooklang</Menu.Item>
          <Menu.Item onSelect={() => download("json")}>Download JSON</Menu.Item>
          <Menu.Item onSelect={() => download("cook")}>Download Cooklang</Menu.Item>
          <Menu.Item onSelect={() => (globalThis as { print?: () => void }).print?.()}>Print</Menu.Item>
          <Menu.Separator />
          <Menu.Item intent="danger" onSelect={() => setConfirming(true)}>
            Delete
          </Menu.Item>
        </Menu>
        <PlanPopover recipe={recipe} open={planning} onOpenChange={setPlanning} onChoose={(date, servings) => void planTo(date, servings)} />
      </div>
      {confirming && (
        <ConfirmDialog
          title={`Delete ${recipe.name}?`}
          confirmLabel="Delete"
          busy={deleting}
          busyLabel="Deleting…"
          aria-label="Delete recipe"
          onCancel={() => {
            if (!deleting) setConfirming(false);
          }}
          onConfirm={() => void remove()}
        >
          <p>It goes from the list for good. This cannot be undone.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
