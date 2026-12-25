import { createRoute } from "@tanstack/react-router";
import { restoreGeneration } from "../../../api/rpc/backup";
import { listDefinitionPacks } from "../../../api/rpc/ingredientDefinitions";
import { listShoppingItems } from "../../../api/rpc/shopping";
import { listUnits } from "../../../api/rpc/units";
import { lazyPage } from "../../../lib/lazyPage";
import { Route as rootRoute } from "../../../routes/root";
import type { DefinitionPack, Unit } from "../../recipes/reference";
import type { ShoppingItem } from "../shopping";

export type ShoppingListData = {
  items: ShoppingItem[];
  /** Every definition's sizes, which the aisle view rounds a line up to. */
  packs: DefinitionPack[];
  /** Every unit: the sizes' units. */
  units: Unit[];
  /** The restore generation the list was read under, or null when it could not be read (offline). */
  generation: number | null;
};

export const shoppingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "shopping",
  loader: async (): Promise<ShoppingListData> => {
    const [items, packs, units, generation] = await Promise.all([
      listShoppingItems(),
      listDefinitionPacks(),
      listUnits({ data: {} }),
      restoreGeneration().then(
        (read) => read.generation,
        () => null
      ),
    ]);
    return { items, packs, units, generation };
  },
  component: lazyPage(() => import("../pages/ShoppingPage"), "ShoppingPage"),
});
