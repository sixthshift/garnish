import type { Database } from "bun:sqlite";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { formatIngredient } from "../../../domain/recipes/ingredient";
import type {
  DefinitionConversion,
  DefinitionPack,
  DefinitionPackInput,
  IngredientDefinitionRow,
  IngredientDefinitionSummary,
} from "../../../domain/recipes/reference";
import { lazy } from "../../../lib/lazy";
import { cleanName, likePattern } from "../../../lib/names";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { alternative, alternativeItem, ingredient, part } from "../recipe/schema";
import { shoppingItem } from "../shopping/schema";
import { unit } from "../unit/schema";
import { definitionConversion, definitionPack, ingredientDefinition } from "./schema";

export type IngredientDefinition = IngredientDefinitionRow;

export type DefinitionInput = Partial<Omit<IngredientDefinition, "id" | "conversions">> & { name: string; conversions?: readonly DefinitionConversionInput[] };

/** A conversion as it is written: the id is the repository's, the definition's is the parent's. */
export type DefinitionConversionInput = Omit<DefinitionConversion, "id">;

/** Lower-cased and trimmed, for comparing the words a definition answers to. */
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
 * The message a rename or a create onto a name another definition already has
 * gets, in place of the database's UNIQUE constraint: the household can merge
 * the two instead.
 */
export function definitionNameTaken(name: string): string {
  return `An ingredient called ${name} already exists — merge them instead?`;
}

/**
 * A note as it should read once its definition is called `next` rather than
 * `previous`: a leading clause made only of words the new name now says and
 * the old one did not ("whole-egg" once "mayonnaise" is "whole-egg
 * mayonnaise") is dropped, since the line is shown by the definition's name and
 * would say the words twice. Anything else is kept as it is. Pure.
 */
export function noteAfterRename(
  note: string,
  previous: Pick<IngredientDefinition, "name" | "pluralName">,
  next: Pick<IngredientDefinition, "name" | "pluralName">
): string {
  const commaAt = note.indexOf(",");
  const lead = (commaAt === -1 ? note : note.slice(0, commaAt)).trim();
  if (lead === "") return note;
  const added = wordsIn(next.name, next.pluralName);
  const had = wordsIn(previous.name, previous.pluralName);
  if (![...wordsIn(lead)].every((word) => added.has(word) && !had.has(word))) return note;
  return commaAt === -1 ? "" : note.slice(commaAt + 1).trim();
}

export function definitionRepository(db: Database) {
  const dz = orm(db);

  /** Every conversion of these definitions, keyed by definition id, in insertion order. */
  function conversionsOf(definitionIds: readonly string[]): Map<string, DefinitionConversion[]> {
    const byDefinition = new Map<string, DefinitionConversion[]>();
    if (definitionIds.length === 0) return byDefinition;
    const rows = dz
      .select()
      .from(definitionConversion)
      .where(inArray(definitionConversion.definitionId, [...definitionIds]))
      .orderBy(sql`rowid`)
      .all();
    for (const row of rows) {
      const list = byDefinition.get(row.definitionId) ?? [];
      list.push({ id: row.id, unitId: row.unitId, quantity: row.quantity, toUnitId: row.toUnitId, toQuantity: row.toQuantity });
      byDefinition.set(row.definitionId, list);
    }
    return byDefinition;
  }

  /** Rows to documents: each definition carries its own conversions. */
  function assemble(rows: (typeof ingredientDefinition.$inferSelect)[]): IngredientDefinition[] {
    const byDefinition = conversionsOf(rows.map((r) => r.id));
    return rows.map((row) => ({ ...row, conversions: byDefinition.get(row.id) ?? [] }));
  }

  /** Replace this definition's conversions with `next`, in one statement pair. */
  function writeConversions(definitionId: string, next: readonly DefinitionConversionInput[]): void {
    dz.delete(definitionConversion).where(eq(definitionConversion.definitionId, definitionId)).run();
    if (next.length === 0) return;
    dz.insert(definitionConversion)
      .values(
        next.map((row) => ({
          id: crypto.randomUUID(),
          definitionId,
          unitId: row.unitId,
          quantity: row.quantity,
          toUnitId: row.toUnitId,
          toQuantity: row.toQuantity,
        }))
      )
      .run();
  }

  /** This definition's sizes, smallest first. */
  function packsOf(id: string): DefinitionPack[] {
    return dz.select().from(definitionPack).where(eq(definitionPack.definitionId, id)).orderBy(asc(definitionPack.quantity), sql`rowid`).all();
  }

  function get(id: string): IngredientDefinition | null {
    const row = dz.select().from(ingredientDefinition).where(eq(ingredientDefinition.id, id)).get();
    return row ? assemble([row])[0]! : null;
  }

  function create(input: DefinitionInput): IngredientDefinition {
    const id = crypto.randomUUID();
    const taken = getByName(cleanName(input.name));
    if (taken) throw new Error(definitionNameTaken(taken.name));
    dz.transaction((tx) => {
      tx.insert(ingredientDefinition)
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

  /** The definition with exactly this name, matched case-insensitively by the column's collation. */
  function getByName(name: string): IngredientDefinition | null {
    const row = dz.select().from(ingredientDefinition).where(eq(ingredientDefinition.name, name.trim())).get();
    return row ? assemble([row])[0]! : null;
  }

  /**
   * The definition that answers to this word: by name first, then by plural, then
   * by alias, each case-insensitively. Null when none does.
   */
  function answeringTo(word: string): IngredientDefinition | null {
    const key = fold(word);
    if (key === "") return null;
    const named = getByName(key);
    if (named) return named;
    const row =
      dz.select().from(ingredientDefinition).where(sql`lower(${ingredientDefinition.pluralName}) = ${key}`).get() ??
      dz
        .select()
        .from(ingredientDefinition)
        .where(sql`EXISTS (SELECT 1 FROM json_each(${ingredientDefinition.aliases}) WHERE lower(json_each.value) = ${key})`)
        .orderBy(asc(ingredientDefinition.name))
        .get();
    return row ? assemble([row])[0]! : null;
  }

  return {
    /** All definitions by name, or those whose name contains `q` (case-insensitive). */
    list(q?: string): IngredientDefinition[] {
      const query = dz.select().from(ingredientDefinition);
      return assemble(
        q?.trim()
          ? query
              .where(sql`${ingredientDefinition.name} LIKE ${likePattern(q)} ESCAPE '\\'`)
              .orderBy(asc(ingredientDefinition.name))
              .all()
          : query.orderBy(asc(ingredientDefinition.name)).all()
      );
    },
    /** How many recipes use each definition, counting a recipe once however many of its rows name it. Definitions no recipe uses are absent. */
    usage(): { definitionId: string; recipes: number }[] {
      return dz
        .select({ definitionId: sql<string>`${ingredient.definitionId}`, recipes: sql<number>`count(distinct ${part.recipeId})` })
        .from(ingredient)
        .innerJoin(part, eq(part.id, ingredient.partId))
        .where(sql`${ingredient.definitionId} IS NOT NULL`)
        .groupBy(ingredient.definitionId)
        .all();
    },
    /** Every definition as a summary, by name: no conversions, for a list or picker that needs nothing else. */
    summaries(): IngredientDefinitionSummary[] {
      return dz
        .select({ id: ingredientDefinition.id, name: ingredientDefinition.name })
        .from(ingredientDefinition)
        .orderBy(asc(ingredientDefinition.name))
        .all();
    },
    get,
    getByName,
    create,

    /**
     * Merge `patch` into the existing definition. Null when `id` is unknown. A name
     * another definition already has is refused with `definitionNameTaken`'s message. A
     * rename drops any alias that now equals the name or plural, and the
     * leading clause of a line's note the new name now says (`noteAfterRename`).
     */
    update(
      id: string,
      patch: Partial<Omit<IngredientDefinition, "id" | "conversions">> & { conversions?: readonly DefinitionConversionInput[] }
    ): IngredientDefinition | null {
      const current = get(id);
      if (!current) return null;
      const { conversions, ...fields } = patch;
      const { id: _id, conversions: _conversions, ...merged } = { ...current, ...fields, name: cleanName(fields.name ?? current.name) };
      const taken = getByName(merged.name);
      if (taken && taken.id !== id) throw new Error(definitionNameTaken(taken.name));
      const own = new Set([fold(merged.name), fold(merged.pluralName ?? "")]);
      const next = { ...merged, aliases: merged.aliases.filter((alias) => !own.has(fold(alias))) };
      const renamed = fold(next.name) !== fold(current.name) || fold(next.pluralName ?? "") !== fold(current.pluralName ?? "");
      dz.transaction((tx) => {
        tx.update(ingredientDefinition).set(next).where(eq(ingredientDefinition.id, id)).run();
        if (conversions) writeConversions(id, conversions);
        if (!renamed) return;
        const lines = tx.select({ id: ingredient.id, note: ingredient.note }).from(ingredient).where(eq(ingredient.definitionId, id)).all();
        for (const line of lines) {
          const note = noteAfterRename(line.note, current, next);
          if (note !== line.note) tx.update(ingredient).set({ note }).where(eq(ingredient.id, line.id)).run();
        }
      });
      return get(id);
    },

    /** Point the definition at a stored picture. False when `id` is unknown. */
    setImage: (id: string, image: string): boolean =>
      dz.update(ingredientDefinition).set({ image }).where(eq(ingredientDefinition.id, id)).returning({ id: ingredientDefinition.id }).all().length > 0,

    /** This definition's conversions, replaced wholesale. Null when `id` is unknown. */
    setConversions(id: string, next: readonly DefinitionConversionInput[]): IngredientDefinition | null {
      if (!get(id)) return null;
      writeConversions(id, next);
      return get(id);
    },

    /** Every size every definition is sold in, by definition then size: what the shopping list rounds to. */
    packs: (): DefinitionPack[] => dz.select().from(definitionPack).orderBy(asc(definitionPack.definitionId), asc(definitionPack.quantity), sql`rowid`).all(),

    packsOf,

    /** This definition's sizes, replaced wholesale. Null when `id` is unknown. */
    setPacks(id: string, next: readonly DefinitionPackInput[]): DefinitionPack[] | null {
      if (!get(id)) return null;
      dz.transaction((tx) => {
        tx.delete(definitionPack).where(eq(definitionPack.definitionId, id)).run();
        if (next.length > 0)
          tx.insert(definitionPack)
            .values(next.map((pack) => ({ id: crypto.randomUUID(), definitionId: id, quantity: pack.quantity, unitId: pack.unitId, name: pack.name ?? "" })))
            .run();
      });
      return packsOf(id);
    },

    /**
     * True when a row was deleted. Ingredients pointing at it are set null by
     * the schema. A shopping line of it keeps reading as it did: its words
     * ("400 g flour") become the line's text before the definition goes, so the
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
          .where(eq(shoppingItem.definitionId, id))
          .all();
        for (const line of lines) {
          const text = formatIngredient({ quantity: line.quantity, unit: line.unit, definition: current, note: "", originalText: "" });
          tx.update(shoppingItem).set({ text, definitionId: null, unitId: null, quantity: null }).where(eq(shoppingItem.id, line.id)).run();
        }
        tx.delete(ingredientDefinition).where(eq(ingredientDefinition.id, id)).run();
      });
      return true;
    },

    /**
     * The definition that answers to `name` — by name, plural or alias,
     * case-insensitively — else a new one, given `pluralName` when one is
     * known, which is looked up the same way first. So "spring onions" finds
     * "spring onion".
     */
    findOrCreate(name: string, pluralName: string | null = null): IngredientDefinition {
      const clean = cleanName(name);
      return answeringTo(clean) ?? (pluralName ? answeringTo(pluralName) : null) ?? create({ name: clean, pluralName });
    },

    /**
     * Repoint every ingredient and shopping line using `sourceId` to
     * `targetId`, keep the source's name, plural and aliases as aliases of the
     * target, then delete the source, in one transaction. Returns the target, or null when either id
     * is unknown. Merging a definition into itself is a no-op that returns it.
     */
    merge(sourceId: string, targetId: string): IngredientDefinition | null {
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
        tx.update(ingredient).set({ definitionId: targetId }).where(eq(ingredient.definitionId, sourceId)).run();
        tx.update(shoppingItem).set({ definitionId: targetId }).where(eq(shoppingItem.definitionId, sourceId)).run();
        // An alternative of the source becomes one of the target. A line now on the target that would offer the target as its
        // own alternative loses that item, and the trigger takes an alternative
        // left with none.
        tx.update(alternativeItem).set({ definitionId: targetId }).where(eq(alternativeItem.definitionId, sourceId)).run();
        const selfOffered = tx
          .select({ id: alternativeItem.id })
          .from(alternativeItem)
          .innerJoin(alternative, eq(alternative.id, alternativeItem.alternativeId))
          .innerJoin(ingredient, eq(ingredient.id, alternative.ingredientId))
          .where(and(eq(alternativeItem.definitionId, targetId), eq(ingredient.definitionId, targetId)))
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
        tx.delete(ingredientDefinition).where(eq(ingredientDefinition.id, sourceId)).run();
        // A definition with no picture takes the one its duplicate had.
        tx.update(ingredientDefinition)
          .set({ aliases, image: target.image ?? source.image })
          .where(eq(ingredientDefinition.id, targetId))
          .run();
      });
      return get(targetId);
    },
  };
}

export type DefinitionRepository = ReturnType<typeof definitionRepository>;

/** The repository over the application database. Tests build their own with `definitionRepository(db)`. */
export default lazy(getDb, definitionRepository);
