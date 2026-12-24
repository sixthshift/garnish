import { Button } from "@sixthshift/design-system/button";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { toast } from "@sixthshift/design-system/overlay";
import { getRouteApi, Link, useRouter } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Page, PageHeader } from "../../../components/Page";
import { useMutate } from "../../../lib/mutate";
import { toastError } from "../../../lib/toast";
import { useBackStack } from "../../../lib/useBackStack";
import { applyRestyle, restoreSteps, restyleSteps } from "../../../server/ai/restyle";
import { StyleSpace } from "../components/style/StyleSpace";
import { forSaving } from "../components/style/styleSession";
import type { RestyledRecipe } from "../restyle";

const route = getRouteApi("/recipes/$slug/style");

/**
 * A saved recipe's Style page: the house style over its steps as they stand,
 * one of the two kept whole, and — once it has been restyled — the way back
 * to the author's words.
 */
export function StyleRecipePage() {
  const { recipe, aiAvailable } = route.useLoaderData();
  const mutate = useMutate();
  const router = useRouter();
  /** The `updatedAt` of the recipe the answer on screen was made from, which Save sends so a recipe changed since is refused. */
  const madeFrom = useRef(recipe.updatedAt);
  const [confirmingRestore, setConfirmingRestore] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const { returnTo } = useBackStack();
  // Done or left, the restyle's card gives way to the recipe.
  const back = () => returnTo({ to: "/recipes/$slug", params: { slug: recipe.slug } });

  const run = async () => {
    const from = router.state.location.pathname;
    const answer = await restyleSteps({ data: { id: recipe.id } });
    madeFrom.current = answer.updatedAt;
    // The answer names the recipe's lines by place, so it is shown over the recipe it read and never over an older copy;
    // a recipe renamed since is at another address, gone to only if this page is still the one open.
    if (router.state.location.pathname !== from) return answer;
    if (answer.slug !== recipe.slug) await router.navigate({ to: "/recipes/$slug/style", params: { slug: answer.slug }, replace: true });
    else if (answer.updatedAt !== recipe.updatedAt) await router.invalidate();
    return answer;
  };

  const save = async (restyled: RestyledRecipe | null) => {
    if (restyled === null) {
      await back();
      return;
    }
    await mutate(() => applyRestyle({ data: { id: recipe.id, expectedUpdatedAt: madeFrom.current, ...forSaving(restyled) } }));
    toast({ intent: "success", title: "Steps restyled" });
    await back();
  };

  const restore = async () => {
    setRestoring(true);
    try {
      await mutate(() => restoreSteps({ data: { id: recipe.id } }));
      toast({ intent: "success", title: "Original steps restored" });
      await back();
    } catch (cause) {
      toastError("Couldn't restore the original steps", cause);
      setRestoring(false);
    }
  };

  return (
    <Page>
      <PageHeader
        title={recipe.name}
        actions={
          <Link to="/recipes/$slug" params={{ slug: recipe.slug }} className="text-sm text-fg-brand">
            Back to the recipe
          </Link>
        }
      />
      {/* Restoring asks no model: it puts back the copy the restyle kept, so it is offered with or without one. */}
      {recipe.restyledAt !== null && (
        <div className="flex flex-wrap items-center gap-2" data-testid="style-restore">
          <Muted as="span" className="grow text-sm">
            {confirmingRestore
              ? "The author’s steps come back and this recipe’s restyle is dropped."
              : aiAvailable
                ? "These steps are already restyled; a new run starts from them."
                : "These steps are restyled."}
          </Muted>
          {confirmingRestore ? (
            <>
              <Button type="button" size="sm" variant="solid" intent="danger" disabled={restoring} onClick={() => void restore()}>
                {restoring ? "Restoring…" : "Restore"}
              </Button>
              <Button type="button" size="sm" variant="ghost" intent="neutral" disabled={restoring} onClick={() => setConfirmingRestore(false)}>
                Keep the restyle
              </Button>
            </>
          ) : (
            <Button type="button" size="sm" variant="outline" intent="neutral" onClick={() => setConfirmingRestore(true)}>
              Restore original steps
            </Button>
          )}
        </div>
      )}
      {!aiAvailable ? (
        <Message intent="neutral" title="No model is configured" data-testid="style-unavailable">
          Restyling needs a model. Set AI_PROVIDER and its key on the server (Settings › AI says which), then come back.
        </Message>
      ) : (
        <StyleSpace
          key={recipe.id}
          recipe={recipe}
          run={run}
          onSave={save}
          saveLabels={{ rewrite: "Save in house style", original: recipe.restyledAt === null ? "Keep as written" : "Keep as it is" }}
          currentLabel={recipe.restyledAt === null ? "As written" : "As it is now"}
          secondary={
            <Button type="button" variant="ghost" intent="neutral" onClick={() => void back()}>
              Cancel
            </Button>
          }
        />
      )}
    </Page>
  );
}
