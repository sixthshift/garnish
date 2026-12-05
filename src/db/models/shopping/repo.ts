import type { Database } from "bun:sqlite";
import { asc, eq, inArray, max, sql } from "drizzle-orm";
import {
  mergeIntoList,
  type ParsedShoppingAdditionInput,
  type ParsedShoppingItemInput,
  type ShoppingAddition,
  type ShoppingItem,
  type ShoppingItemSourceInput,
  shoppingItemInputSchema,
} from "../../../domain/shopping/shopping";
import { lazy } from "../../../lib/lazy";
import { getDb } from "../../../server/core/db";
import { type Executor, orm } from "../../connection/client";
import { aisleRepository } from "../aisle/repo";
import { nowUtc } from "../columns";
import { foodRepository } from "../food/repo";
import { recipe } from "../recipe/schema";
import { referenceReader } from "../references";
import { unitRepository } from "../unit/repo";
import { shoppingItem, shoppingItemSource } from "./schema";

const order = [asc(shoppingItem.position), asc(shoppingItem.createdAt)];

export function shoppingRepository(db: Database) {
  const dz = orm(db);
  const units = unitRepository(db);
  const foods = foodRepository(db);
  const aisles = aisleRepository(db);

  // --- Document assembly ---------------------------------------------------

  /** Turn stored rows into documents: nested food and unit, sources under their line. */
  function assemble(rows: (typeof shoppingItem.$inferSelect)[]): ShoppingItem[] {
    if (rows.length === 0) return [];
    const refs = referenceReader({ units, foods, aisles });

    // Sources in the order they were written; rowid is that order, and the
    // table has no position column because nothing reorders them.
    const sourceRows = dz
      .select()
      .from(shoppingItemSource)
      .where(
        inArray(
          shoppingItemSource.itemId,
          rows.map((r) => r.id)
        )
      )
      .orderBy(sql`rowid`)
      .all();

    // The live recipes' slugs, for the row's link to each, and their photos, for a desktop's meals key; a deleted recipe has neither.
    const recipeIds = [...new Set(sourceRows.flatMap((s) => (s.recipeId === null ? [] : [s.recipeId])))];
    const live = new Map(
      recipeIds.length === 0
        ? []
        : dz
            .select({ id: recipe.id, slug: recipe.slug, image: recipe.image })
            .from(recipe)
            .where(inArray(recipe.id, recipeIds))
            .all()
            .map((row) => [row.id, row])
    );

    const sourcesByItem = new Map<string, ShoppingItem["sources"]>();
    for (const s of sourceRows) {
      const list = sourcesByItem.get(s.itemId) ?? [];
      list.push({
        id: s.id,
        recipeId: s.recipeId,
        recipeSlug: s.recipeId === null ? null : (live.get(s.recipeId)?.slug ?? null),
        recipeImage: s.recipeId === null ? null : (live.get(s.recipeId)?.image ?? null),
        recipeName: s.recipeName,
        partName: s.partName,
        servings: s.servings,
        quantity: s.quantity,
        unit: refs.unit(s.unitId),
        planDate: s.planDate,
      });
      sourcesByItem.set(s.itemId, list);
    }

    return rows.map((row) => ({
      id: row.id,
      position: row.position,
      quantity: row.quantity,
      unit: refs.unit(row.unitId),
      food: refs.food(row.foodId),
      text: row.text,
      ticked: row.ticked,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      sources: sourcesByItem.get(row.id) ?? [],
    }));
  }

  function get(id: string): ShoppingItem | null {
    const row = dz.select().from(shoppingItem).where(eq(shoppingItem.id, id)).get();
    return row ? assemble([row])[0]! : null;
  }

  /** The whole list in position order. */
  const list = (): ShoppingItem[] =>
    assemble(
      dz
        .select()
        .from(shoppingItem)
        .orderBy(...order)
        .all()
    );

  /** The next free position: the end of the list, or 0 when it is empty. */
  function nextPosition(tx: Executor = dz): number {
    const row = tx
      .select({ n: max(shoppingItem.position) })
      .from(shoppingItem)
      .get();
    return row?.n === null || row?.n === undefined ? 0 : row.n + 1;
  }

  /** Insert `items` at the end of the list with their sources, on `tx`. Returns their new ids in order. */
  function insertLines(tx: Executor, items: readonly ParsedShoppingItemInput[]): string[] {
    const ids = items.map(() => crypto.randomUUID());
    const start = nextPosition(tx);
    items.forEach((item, index) => {
      tx.insert(shoppingItem)
        .values({
          id: ids[index]!,
          position: start + index,
          foodId: item.foodId,
          unitId: item.unitId,
          quantity: item.quantity,
          text: item.text,
          ticked: item.ticked,
        })
        .run();
      insertSources(tx, ids[index]!, item.sources);
    });
    return ids;
  }

  function insertSources(tx: Executor, itemId: string, sources: readonly ShoppingItemSourceInput[]): void {
    for (const source of sources) {
      tx.insert(shoppingItemSource)
        .values({
          id: crypto.randomUUID(),
          itemId,
          recipeId: source.recipeId,
          recipeName: source.recipeName,
          partName: source.partName,
          servings: source.servings,
          quantity: source.quantity,
          unitId: source.unitId,
          planDate: source.planDate,
        })
        .run();
    }
  }

  /** Set a line's new total and append its sources, on `tx`. False, and nothing written, when the line is gone. */
  function mergeLine(tx: Executor, id: string, quantity: number | null, sources: readonly ShoppingItemSourceInput[]): boolean {
    const changed = tx.update(shoppingItem).set({ quantity, updatedAt: nowUtc }).where(eq(shoppingItem.id, id)).returning({ id: shoppingItem.id }).all();
    if (changed.length === 0) return false;
    insertSources(tx, id, sources);
    return true;
  }

  /** Additions by ids with their food and unit read as they stand now. A food that has gone since leaves the line its words. */
  function resolveAdditions(inputs: readonly ParsedShoppingAdditionInput[]): ShoppingAddition[] {
    const refs = referenceReader({ units, foods, aisles });
    return inputs.map((input) => {
      const food = refs.food(input.foodId);
      return {
        quantity: input.quantity,
        unit: food === null ? null : refs.unit(input.unitId),
        food,
        originalText: input.originalText,
        fixed: input.fixed,
        source: input.source,
      };
    });
  }

  const repo = {
    list,
    get,
    /**
     * Append lines to the end of the list, with their sources, in one
     * transaction. Merging is the caller's job: this writes what it is
     * given. Returns the stored lines in the order they were added.
     */
    addMany(items: readonly ParsedShoppingItemInput[]): ShoppingItem[] {
      if (items.length === 0) return [];
      const ids = dz.transaction((tx) => insertLines(tx, items));
      return ids.map((id) => get(id)!);
    },

    /**
     * Absorb additions into an existing line (`mergeIntoList`'s `merges`): set its new
     * total and append the sources that made it up, in one transaction. Null
     * when `id` is unknown. Every other write to a line leaves its provenance alone.
     */
    mergeInto(id: string, quantity: number | null, sources: readonly ShoppingItemSourceInput[]): ShoppingItem | null {
      const merged = dz.transaction((tx) => mergeLine(tx, id, quantity, sources));
      return merged ? get(id) : null;
    },

    /**
     * Several `mergeInto`s in one transaction: all of them or none. A line
     * that has gone since the merge was planned (removed on another device) is
     * skipped rather than failing the rest. Returns the lines it merged into.
     */
    mergeMany(merges: readonly { id: string; quantity: number | null; sources: readonly ShoppingItemSourceInput[] }[]): ShoppingItem[] {
      const merged = dz.transaction((tx) => merges.filter((merge) => mergeLine(tx, merge.id, merge.quantity, merge.sources)).map((merge) => merge.id));
      return merged.map((id) => get(id)!);
    },

    /**
     * Add `additions` to the list as one "Add to shopping list" does: merged
     * into the lines already there (`mergeIntoList`), the rest appended. The
     * list is read, the merge worked out and every line written in one
     * transaction, so a tick or an add from another device cannot land
     * between the read and the write and be overwritten. Returns how many
     * lines it touched, not how many rows came in.
     */
    addMerged(additions: readonly ShoppingAddition[]): number {
      if (additions.length === 0) return 0;
      return dz.transaction((tx) => {
        const plan = mergeIntoList(list(), additions);
        // The plan is the write shape before defaults, as a POST body would arrive.
        if (plan.additions.length > 0)
          insertLines(
            tx,
            plan.additions.map((item) => shoppingItemInputSchema.parse(item))
          );
        for (const line of plan.merges) mergeLine(tx, line.id, line.quantity, line.sources);
        return plan.additions.length + plan.merges.length;
      });
    },

    /** `addMerged` for additions sent by ids (`shoppingAdditionInputSchema`): each food and unit read as it is now, then merged. */
    addMergedInputs(inputs: readonly ParsedShoppingAdditionInput[]): number {
      return repo.addMerged(resolveAdditions(inputs));
    },

    /** Tick or untick a line — the supermarket's only write. Null when `id` is unknown. */
    tick(id: string, ticked: boolean): ShoppingItem | null {
      const changed = dz.update(shoppingItem).set({ ticked, updatedAt: nowUtc }).where(eq(shoppingItem.id, id)).returning({ id: shoppingItem.id }).all();
      return changed.length > 0 ? get(id) : null;
    },

    /** True when a row was deleted. Its sources cascade with it. */
    remove: (id: string): boolean => dz.delete(shoppingItem).where(eq(shoppingItem.id, id)).returning({ id: shoppingItem.id }).all().length > 0,

    /** Delete every ticked line. Returns how many went. */
    clearTicked: (): number => dz.delete(shoppingItem).where(eq(shoppingItem.ticked, true)).returning({ id: shoppingItem.id }).all().length,
  };
  return repo;
}

export type ShoppingRepository = ReturnType<typeof shoppingRepository>;

/** The repository over the application database. Tests build their own with `shoppingRepository(db)`. */
export default lazy(getDb, shoppingRepository);
