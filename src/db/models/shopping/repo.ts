import type { Database } from "bun:sqlite";
import { and, asc, eq, inArray, isNotNull, max, ne, sql } from "drizzle-orm";
import {
  mealKey,
  mergeIntoList,
  type ParsedShoppingAdditionInput,
  type ParsedShoppingItemInput,
  quantityWithout,
  type ShoppingAddition,
  type ShoppingAdditionInput,
  type ShoppingItem,
  type ShoppingItemSourceInput,
  shoppingItemInputSchema,
} from "../../../domain/shopping/shopping";
import { lazy } from "../../../lib/lazy";
import { getDb } from "../../../server/core/db";
import { type Executor, orm } from "../../connection/client";
import { aisleRepository } from "../aisle/repo";
import { nowUtc } from "../columns";
import { definitionRepository } from "../ingredientDefinition/repo";
import { ingredientDefinition } from "../ingredientDefinition/schema";
import { recipe } from "../recipe/schema";
import { referenceReader } from "../references";
import { unitRepository } from "../unit/repo";
import { shoppingItem, shoppingItemSource } from "./schema";

const order = [asc(shoppingItem.position), asc(shoppingItem.createdAt)];

export function shoppingRepository(db: Database) {
  const dz = orm(db);
  const units = unitRepository(db);
  const definitions = definitionRepository(db);
  const aisles = aisleRepository(db);

  // --- Document assembly ---------------------------------------------------

  /** Turn stored rows into documents: nested definition and unit, sources under their line. */
  function assemble(rows: (typeof shoppingItem.$inferSelect)[]): ShoppingItem[] {
    if (rows.length === 0) return [];
    const refs = referenceReader({ units, definitions, aisles });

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
      definition: refs.definition(row.definitionId),
      text: row.text,
      ticked: row.ticked,
      assumed: row.assumed,
      wanted: row.wanted,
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
          definitionId: item.definitionId,
          unitId: item.unitId,
          quantity: item.quantity,
          text: item.text,
          ticked: item.ticked,
          assumed: item.assumed,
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

  /** Additions by ids with their definition and unit read as they stand now. A definition that has gone since leaves the line its words. */
  function resolveAdditions(inputs: readonly ParsedShoppingAdditionInput[]): ShoppingAddition[] {
    const refs = referenceReader({ units, definitions, aisles });
    return inputs.map((input) => {
      const definition = refs.definition(input.definitionId);
      return {
        quantity: input.quantity,
        unit: definition === null ? null : refs.unit(input.unitId),
        definition,
        originalText: input.originalText,
        fixed: input.fixed,
        source: input.source,
      };
    });
  }

  type Line = typeof shoppingItem.$inferSelect;

  /** What the definition's other lines hold of its date from before their ticks: "3 onions" and "1 kg onions" are one definition got once. */
  function otherStamps(tx: Executor, line: Line): (string | null)[] {
    if (line.definitionId === null) return [];
    return tx
      .select({ gotBefore: shoppingItem.gotBefore })
      .from(shoppingItem)
      .where(and(eq(shoppingItem.definitionId, line.definitionId), ne(shoppingItem.id, line.id), isNotNull(shoppingItem.gotBefore)))
      .all()
      .map((other) => other.gotBefore);
  }

  /** Say the line's definition was got at `now`, once a line. Returns what the line keeps so it can be undone: the date before, '' for none, null with no definition. */
  function stampGot(tx: Executor, line: Line, now: Date): string | null {
    if (line.definitionId === null || line.gotBefore !== null) return line.gotBefore;
    const current = tx
      .select({ lastGotAt: ingredientDefinition.lastGotAt })
      .from(ingredientDefinition)
      .where(eq(ingredientDefinition.id, line.definitionId))
      .get();
    tx.update(ingredientDefinition).set({ lastGotAt: now.toISOString() }).where(eq(ingredientDefinition.id, line.definitionId)).run();
    return otherStamps(tx, line)[0] ?? current?.lastGotAt ?? "";
  }

  /** Undo the line's stamp. The last of the definition's stamps undone puts the definition back as it was before the first. */
  function unstampGot(tx: Executor, line: Line): null {
    if (line.definitionId !== null && line.gotBefore !== null && otherStamps(tx, line).length === 0)
      tx.update(ingredientDefinition)
        .set({ lastGotAt: line.gotBefore === "" ? null : line.gotBefore })
        .where(eq(ingredientDefinition.id, line.definitionId))
        .run();
    return null;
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
     * lines it touched, not how many rows came in. `now` decides which definitions
     * are still assumed to be in the house.
     */
    addMerged(additions: readonly ShoppingAddition[], now: Date = new Date()): number {
      if (additions.length === 0) return 0;
      return dz.transaction((tx) => {
        const plan = mergeIntoList(list(), additions, now);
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

    /** `addMerged` for additions sent by ids (`shoppingAdditionInputSchema`): each definition and unit read as it is now, then merged. */
    addMergedInputs(inputs: readonly ParsedShoppingAdditionInput[], now: Date = new Date()): number {
      return repo.addMerged(resolveAdditions(inputs), now);
    },

    /**
     * Tick or untick a line — the supermarket's only write. Null when `id` is
     * unknown. A tick is the household getting the definition: it stamps the definition's
     * `lastGotAt` with `now`, which is what its check-in counts from, and the
     * line keeps what the definition said before (`gotBefore`), so an untick, the
     * tick having been a slip, puts it back. Either way the line stops being
     * `assumed`: a tick puts it in the trolley, and an untick makes it one to
     * buy (`wanted`), wherever it was before.
     */
    tick(id: string, ticked: boolean, now: Date = new Date()): ShoppingItem | null {
      const done = dz.transaction((tx) => {
        const line = tx.select().from(shoppingItem).where(eq(shoppingItem.id, id)).get();
        if (!line) return false;
        const gotBefore = ticked ? stampGot(tx, line, now) : unstampGot(tx, line);
        tx.update(shoppingItem)
          .set({ ticked, assumed: false, wanted: !ticked || line.wanted, gotBefore, updatedAt: nowUtc })
          .where(eq(shoppingItem.id, id))
          .run();
        return true;
      });
      return done ? get(id) : null;
    },

    /**
     * "I have these", from the cupboard card: each line's definition was got as of
     * `now`, so its check-in starts again, and the line is left out of the
     * list as any assumed one is. An untick (`tick`) undoes it, the definition's
     * date included. A line that has gone, or has no definition, is skipped.
     * Returns how many lines it left out.
     */
    have(ids: readonly string[], now: Date = new Date()): number {
      return dz.transaction((tx) => {
        let left = 0;
        for (const id of ids) {
          const line = tx.select().from(shoppingItem).where(eq(shoppingItem.id, id)).get();
          if (!line || line.definitionId === null) continue;
          const gotBefore = stampGot(tx, line, now);
          tx.update(shoppingItem).set({ ticked: true, assumed: true, wanted: false, gotBefore, updatedAt: nowUtc }).where(eq(shoppingItem.id, id)).run();
          left += 1;
        }
        return left;
      });
    },

    /**
     * Take these meals (`mealKey`) off the list: a plan that changed, or
     * dinners whose day has gone. Each line gives up what they asked for, and
     * a line nothing else asked for goes. What is in the trolley is bought, so
     * it stays, and only forgets which meal it was for. Returns what came off
     * the lines still to buy, as the additions that put it back.
     */
    takeOffMeals(keys: readonly string[]): ShoppingAdditionInput[] {
      const off = new Set(keys);
      return dz.transaction((tx) => {
        const removed: ShoppingAdditionInput[] = [];
        for (const item of list()) {
          const gone = item.sources.filter((source) => off.has(mealKey(source)));
          if (gone.length === 0) continue;
          const drop = () =>
            tx
              .delete(shoppingItemSource)
              .where(
                inArray(
                  shoppingItemSource.id,
                  gone.map((source) => source.id)
                )
              )
              .run();
          if (item.ticked && !item.assumed) {
            drop();
            continue;
          }
          for (const source of gone) {
            const { recipeId, recipeName, partName, servings, planDate } = source;
            removed.push({
              quantity: source.quantity,
              unitId: (source.unit ?? item.unit)?.id ?? null,
              definitionId: item.definition?.id ?? null,
              originalText: item.text,
              source: { recipeId, recipeName, partName, servings, planDate },
            });
          }
          if (gone.length === item.sources.length) {
            tx.delete(shoppingItem).where(eq(shoppingItem.id, item.id)).run();
            continue;
          }
          drop();
          tx.update(shoppingItem)
            .set({ quantity: quantityWithout(item, gone), updatedAt: nowUtc })
            .where(eq(shoppingItem.id, item.id))
            .run();
        }
        return removed;
      });
    },

    /** True when a row was deleted. Its sources cascade with it. */
    remove: (id: string): boolean => dz.delete(shoppingItem).where(eq(shoppingItem.id, id)).returning({ id: shoppingItem.id }).all().length > 0,

    /** Delete every ticked line, the assumed ones with them. Returns how many left the trolley: an assumed line was never in it. */
    clearTicked: (): number =>
      dz
        .delete(shoppingItem)
        .where(eq(shoppingItem.ticked, true))
        .returning({ assumed: shoppingItem.assumed })
        .all()
        .filter((line) => !line.assumed).length,
  };
  return repo;
}

export type ShoppingRepository = ReturnType<typeof shoppingRepository>;

/** The repository over the application database. Tests build their own with `shoppingRepository(db)`. */
export default lazy(getDb, shoppingRepository);
