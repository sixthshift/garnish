import type { Database } from "bun:sqlite";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { formatIngredient } from "../../../domain/recipes/ingredient";
import type { FoodConversion, FoodPack, FoodPackInput, FoodRow, FoodSummary } from "../../../domain/recipes/reference";
import { lazy } from "../../../lib/lazy";
import { cleanName, likePattern } from "../../../lib/names";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { alternative, alternativeItem, ingredient, part } from "../recipe/schema";
import { shoppingItem } from "../shopping/schema";
import { unit } from "../unit/schema";
import { food, foodConversion, foodPack } from "./schema";

export type Food = FoodRow;

export type FoodInput = Partial<Omit<Food, "id" | "conversions">> & { name: string; conversions?: readonly FoodConversionInput[] };

/** A conversion as it is written: the id is the repository's, the food's is the parent's. */
export type FoodConversionInput = Omit<FoodConversion, "id">;

/** Lower-cased and trimmed, for comparing the words a food answers to. */
const fold = (text: string) => text.trim().toLowerCase();

/** The words of these names, lower-cased. */
const wordsIn = (...names: (string | null | undefined)[]): Set<string> =>
  new Set(
    names
      .join(" ")
      .toLowerCase()
      .split(/\s+/)
      .filter((word) => word !== "")
  );

/**
 * The message a rename or a create onto a name another food already has
 * gets, in place of the database's UNIQUE constraint: the household can merge
 * the two instead.
 */
export function foodNameTaken(name: string): string {
  return `A food called ${name} already exists — merge them instead?`;
}

/**
 * A note as it should read once its food is called `next` rather than
 * `previous`: a leading clause made only of words the new name now says and
 * the old one did not ("whole-egg" once "mayonnaise" is "whole-egg
 * mayonnaise") is dropped, since the line is shown by the food's name and
 * would say the words twice. Anything else is kept as it is. Pure.
 */
export function noteAfterRename(note: string, previous: Pick<Food, "name" | "pluralName">, next: Pick<Food, "name" | "pluralName">): string {
  const commaAt = note.indexOf(",");
  const lead = (commaAt === -1 ? note : note.slice(0, commaAt)).trim();
  if (lead === "") return note;
  const added = wordsIn(next.name, next.pluralName);
  const had = wordsIn(previous.name, previous.pluralName);
  if (![...wordsIn(lead)].every((word) => added.has(word) && !had.has(word))) return note;
  return commaAt === -1 ? "" : note.slice(commaAt + 1).trim();
}

export function foodRepository(db: Database) {
  const dz = orm(db);

  /** Every conversion of these foods, keyed by food id, in insertion order. */
  function conversionsOf(foodIds: readonly string[]): Map<string, FoodConversion[]> {
    const byFood = new Map<string, FoodConversion[]>();
    if (foodIds.length === 0) return byFood;
    const rows = dz
      .select()
      .from(foodConversion)
      .where(inArray(foodConversion.foodId, [...foodIds]))
      .orderBy(sql`rowid`)
      .all();
    for (const row of rows) {
      const list = byFood.get(row.foodId) ?? [];
      list.push({ id: row.id, unitId: row.unitId, quantity: row.quantity, toUnitId: row.toUnitId, toQuantity: row.toQuantity });
      byFood.set(row.foodId, list);
    }
    return byFood;
  }

  /** Rows to documents: each food carries its own conversions. */
  function assemble(rows: (typeof food.$inferSelect)[]): Food[] {
    const byFood = conversionsOf(rows.map((r) => r.id));
    return rows.map((row) => ({ ...row, conversions: byFood.get(row.id) ?? [] }));
  }

  /** Replace this food's conversions with `next`, in one statement pair. */
  function writeConversions(foodId: string, next: readonly FoodConversionInput[]): void {
    dz.delete(foodConversion).where(eq(foodConversion.foodId, foodId)).run();
    if (next.length === 0) return;
    dz.insert(foodConversion)
      .values(
        next.map((row) => ({
          id: crypto.randomUUID(),
          foodId,
          unitId: row.unitId,
          quantity: row.quantity,
          toUnitId: row.toUnitId,
          toQuantity: row.toQuantity,
        }))
      )
      .run();
  }

  /** This food's sizes, smallest first. */
  function packsOf(id: string): FoodPack[] {
    return dz.select().from(foodPack).where(eq(foodPack.foodId, id)).orderBy(asc(foodPack.quantity), sql`rowid`).all();
  }

  function get(id: string): Food | null {
    const row = dz.select().from(food).where(eq(food.id, id)).get();
    return row ? assemble([row])[0]! : null;
  }

  function create(input: FoodInput): Food {
    const id = crypto.randomUUID();
    const taken = getByName(cleanName(input.name));
    if (taken) throw new Error(foodNameTaken(taken.name));
    dz.transaction((tx) => {
      tx.insert(food)
        .values({
          id,
          name: cleanName(input.name),
          pluralName: input.pluralName ?? null,
          aliases: input.aliases ?? [],
          aisleId: input.aisleId ?? null,
          recipeId: input.recipeId ?? null,
          checkIn: input.checkIn ?? null,
          lastGotAt: input.lastGotAt ?? null,
          image: input.image ?? null,
        })
        .run();
      if (input.conversions?.length) writeConversions(id, input.conversions);
    });
    return get(id)!;
  }

  /** The food with exactly this name, matched case-insensitively by the column's collation. */
  function getByName(name: string): Food | null {
    const row = dz.select().from(food).where(eq(food.name, name.trim())).get();
    return row ? assemble([row])[0]! : null;
  }

  /**
   * The food that answers to this word: by name first, then by plural, then
   * by alias, each case-insensitively. Null when none does.
   */
  function answeringTo(word: string): Food | null {
    const key = fold(word);
    if (key === "") return null;
    const named = getByName(key);
    if (named) return named;
    const row =
      dz.select().from(food).where(sql`lower(${food.pluralName}) = ${key}`).get() ??
      dz.select().from(food).where(sql`EXISTS (SELECT 1 FROM json_each(${food.aliases}) WHERE lower(json_each.value) = ${key})`).orderBy(asc(food.name)).get();
    return row ? assemble([row])[0]! : null;
  }

  return {
    /** All foods by name, or those whose name contains `q` (case-insensitive). */
    list(q?: string): Food[] {
      const query = dz.select().from(food);
      return assemble(
        q?.trim()
          ? query
              .where(sql`${food.name} LIKE ${likePattern(q)} ESCAPE '\\'`)
              .orderBy(asc(food.name))
              .all()
          : query.orderBy(asc(food.name)).all()
      );
    },
    /** How many recipes use each food, counting a recipe once however many of its rows name it. Foods no recipe uses are absent. */
    usage(): { foodId: string; recipes: number }[] {
      return dz
        .select({ foodId: sql<string>`${ingredient.foodId}`, recipes: sql<number>`count(distinct ${part.recipeId})` })
        .from(ingredient)
        .innerJoin(part, eq(part.id, ingredient.partId))
        .where(sql`${ingredient.foodId} IS NOT NULL`)
        .groupBy(ingredient.foodId)
        .all();
    },
    /** Every food as a summary, by name: no conversions, for a list or picker that needs nothing else. */
    summaries(): FoodSummary[] {
      return dz.select({ id: food.id, name: food.name }).from(food).orderBy(asc(food.name)).all();
    },
    get,
    getByName,
    create,

    /**
     * Merge `patch` into the existing food. Null when `id` is unknown. A name
     * another food already has is refused with `foodNameTaken`'s message. A
     * rename drops any alias that now equals the name or plural, and the
     * leading clause of a line's note the new name now says (`noteAfterRename`).
     */
    update(id: string, patch: Partial<Omit<Food, "id" | "conversions">> & { conversions?: readonly FoodConversionInput[] }): Food | null {
      const current = get(id);
      if (!current) return null;
      const { conversions, ...fields } = patch;
      const { id: _id, conversions: _conversions, ...merged } = { ...current, ...fields, name: cleanName(fields.name ?? current.name) };
      const taken = getByName(merged.name);
      if (taken && taken.id !== id) throw new Error(foodNameTaken(taken.name));
      const own = new Set([fold(merged.name), fold(merged.pluralName ?? "")]);
      const next = { ...merged, aliases: merged.aliases.filter((alias) => !own.has(fold(alias))) };
      const renamed = fold(next.name) !== fold(current.name) || fold(next.pluralName ?? "") !== fold(current.pluralName ?? "");
      dz.transaction((tx) => {
        tx.update(food).set(next).where(eq(food.id, id)).run();
        if (conversions) writeConversions(id, conversions);
        if (!renamed) return;
        const lines = tx.select({ id: ingredient.id, note: ingredient.note }).from(ingredient).where(eq(ingredient.foodId, id)).all();
        for (const line of lines) {
          const note = noteAfterRename(line.note, current, next);
          if (note !== line.note) tx.update(ingredient).set({ note }).where(eq(ingredient.id, line.id)).run();
        }
      });
      return get(id);
    },

    /** Point the food at a stored picture. False when `id` is unknown. */
    setImage: (id: string, image: string): boolean => dz.update(food).set({ image }).where(eq(food.id, id)).returning({ id: food.id }).all().length > 0,

    /** This food's conversions, replaced wholesale. Null when `id` is unknown. */
    setConversions(id: string, next: readonly FoodConversionInput[]): Food | null {
      if (!get(id)) return null;
      writeConversions(id, next);
      return get(id);
    },

    /** Every size every food is sold in, by food then size: what the shopping list rounds to. */
    packs: (): FoodPack[] => dz.select().from(foodPack).orderBy(asc(foodPack.foodId), asc(foodPack.quantity), sql`rowid`).all(),

    packsOf,

    /** This food's sizes, replaced wholesale. Null when `id` is unknown. */
    setPacks(id: string, next: readonly FoodPackInput[]): FoodPack[] | null {
      if (!get(id)) return null;
      dz.transaction((tx) => {
        tx.delete(foodPack).where(eq(foodPack.foodId, id)).run();
        if (next.length > 0)
          tx.insert(foodPack)
            .values(next.map((pack) => ({ id: crypto.randomUUID(), foodId: id, quantity: pack.quantity, unitId: pack.unitId, name: pack.name ?? "" })))
            .run();
      });
      return packsOf(id);
    },

    /**
     * True when a row was deleted. Ingredients pointing at it are set null by
     * the schema. A shopping line of it keeps reading as it did: its words
     * ("400 g flour") become the line's text before the food goes, so the
     * line is left as free text rather than blank.
     */
    remove(id: string): boolean {
      const current = get(id);
      if (!current) return false;
      dz.transaction((tx) => {
        const lines = tx
          .select({ id: shoppingItem.id, quantity: shoppingItem.quantity, unit })
          .from(shoppingItem)
          .leftJoin(unit, eq(unit.id, shoppingItem.unitId))
          .where(eq(shoppingItem.foodId, id))
          .all();
        for (const line of lines) {
          const text = formatIngredient({ quantity: line.quantity, unit: line.unit, food: current, note: "", originalText: "" });
          tx.update(shoppingItem).set({ text, foodId: null, unitId: null, quantity: null }).where(eq(shoppingItem.id, line.id)).run();
        }
        tx.delete(food).where(eq(food.id, id)).run();
      });
      return true;
    },

    /**
     * The food that answers to `name` — by name, plural or alias,
     * case-insensitively — else a new one, given `pluralName` when one is
     * known, which is looked up the same way first. So "spring onions" finds
     * "spring onion".
     */
    findOrCreate(name: string, pluralName: string | null = null): Food {
      const clean = cleanName(name);
      return answeringTo(clean) ?? (pluralName ? answeringTo(pluralName) : null) ?? create({ name: clean, pluralName });
    },

    /**
     * Repoint every ingredient and shopping line using `sourceId` to
     * `targetId`, keep the source's name, plural and aliases as aliases of the
     * target, then delete the source, in one transaction. Returns the target, or null when either id
     * is unknown. Merging a food into itself is a no-op that returns it.
     */
    merge(sourceId: string, targetId: string): Food | null {
      if (sourceId === targetId) return get(targetId);
      const target = get(targetId);
      const source = get(sourceId);
      if (!target || !source) return null;
      // The words the source answered to become the target's aliases, so the
      // next import reads them as the target rather than making the source again.
      const known = new Set([target.name, target.pluralName ?? "", ...target.aliases].map(fold));
      const aliases = [...target.aliases];
      for (const word of [source.name, source.pluralName ?? "", ...source.aliases]) {
        if (word.trim() === "" || known.has(fold(word))) continue;
        known.add(fold(word));
        aliases.push(word.trim());
      }
      dz.transaction((tx) => {
        tx.update(ingredient).set({ foodId: targetId }).where(eq(ingredient.foodId, sourceId)).run();
        tx.update(shoppingItem).set({ foodId: targetId }).where(eq(shoppingItem.foodId, sourceId)).run();
        // An alternative of the source becomes one of the target. A line now on the target that would offer the target as its
        // own alternative loses that item, and the trigger takes an alternative
        // left with none.
        tx.update(alternativeItem).set({ foodId: targetId }).where(eq(alternativeItem.foodId, sourceId)).run();
        const selfOffered = tx
          .select({ id: alternativeItem.id })
          .from(alternativeItem)
          .innerJoin(alternative, eq(alternative.id, alternativeItem.alternativeId))
          .innerJoin(ingredient, eq(ingredient.id, alternative.ingredientId))
          .where(and(eq(alternativeItem.foodId, targetId), eq(ingredient.foodId, targetId)))
          .all();
        if (selfOffered.length > 0)
          tx.delete(alternativeItem)
            .where(
              inArray(
                alternativeItem.id,
                selfOffered.map((row) => row.id)
              )
            )
            .run();
        tx.delete(food).where(eq(food.id, sourceId)).run();
        // A food with no picture takes the one its duplicate had.
        tx.update(food)
          .set({ aliases, image: target.image ?? source.image })
          .where(eq(food.id, targetId))
          .run();
      });
      return get(targetId);
    },
  };
}

export type FoodRepository = ReturnType<typeof foodRepository>;

/** The repository over the application database. Tests build their own with `foodRepository(db)`. */
export default lazy(getDb, foodRepository);
