import type { Database } from "bun:sqlite";
import { and, asc, eq, isNull, or, sql } from "drizzle-orm";
import { lazy } from "../../../lib/lazy";
import { cleanName, likePattern } from "../../../lib/names";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { definitionConversion, definitionPack } from "../ingredientDefinition/schema";
import { alternative, alternativeItem, ingredient, recipe } from "../recipe/schema";
import { shoppingItem, shoppingItemSource } from "../shopping/schema";
import { unit } from "./schema";

export type Unit = {
  id: string;
  name: string;
  pluralName: string | null;
  abbreviation: string;
  useAbbreviation: boolean;
  fraction: boolean;
  portion: boolean;
  standardQuantity: number | null;
  standardUnitId: string | null;
};

export type UnitInput = Partial<Omit<Unit, "id">> & { name: string };

export function unitRepository(db: Database) {
  const dz = orm(db);

  function get(id: string): Unit | null {
    return dz.select().from(unit).where(eq(unit.id, id)).get() ?? null;
  }

  function create(input: UnitInput): Unit {
    const id = crypto.randomUUID();
    dz.insert(unit)
      .values({
        id,
        name: cleanName(input.name),
        pluralName: input.pluralName ?? null,
        abbreviation: input.abbreviation ?? "",
        useAbbreviation: input.useAbbreviation ?? false,
        fraction: input.fraction ?? true,
        portion: input.portion ?? false,
        standardQuantity: input.standardQuantity ?? null,
        standardUnitId: input.standardUnitId ?? null,
      })
      .run();
    return get(id)!;
  }

  /** The unit with exactly this name, matched case-insensitively by the column's collation. */
  function getByName(name: string): Unit | null {
    return dz.select().from(unit).where(eq(unit.name, name.trim())).get() ?? null;
  }

  return {
    /** All units by name, or those whose name contains `q` (case-insensitive). */
    list(q?: string): Unit[] {
      const query = dz.select().from(unit);
      return q?.trim()
        ? query
            .where(sql`${unit.name} LIKE ${likePattern(q)} ESCAPE '\\'`)
            .orderBy(asc(unit.name))
            .all()
        : query.orderBy(asc(unit.name)).all();
    },
    get,
    getByName,
    create,

    /** Merge `patch` into the existing unit. Null when `id` is unknown. */
    update(id: string, patch: Partial<Omit<Unit, "id">>): Unit | null {
      const current = get(id);
      if (!current) return null;
      const { id: _id, ...next } = { ...current, ...patch, name: cleanName(patch.name ?? current.name) };
      dz.update(unit).set(next).where(eq(unit.id, id)).run();
      return get(id);
    },

    /** True when a row was deleted. Ingredient and recipe references are set null by the schema. */
    remove: (id: string): boolean => dz.delete(unit).where(eq(unit.id, id)).returning({ id: unit.id }).all().length > 0,

    /** Existing unit whose name matches case-insensitively, else a new one. */
    findOrCreate(name: string): Unit {
      const clean = cleanName(name);
      return getByName(clean) ?? create({ name: clean });
    },

    /**
     * Repoint everything using `sourceId` to `targetId` — ingredients, recipe
     * yields, alternatives, shopping lines and their sources, definition
     * conversions and the sizes definitions are sold in, and other units' standard
     * links — then delete the source, in one transaction. A conversion or size
     * the target already has is dropped rather than doubled, and so is a
     * conversion between the two units themselves, which would now be from a
     * unit to itself. The source's own standard link passes to a target that
     * has none. Returns the target, or null when either id is unknown.
     * Merging a unit into itself is a no-op that returns it.
     */
    merge(sourceId: string, targetId: string): Unit | null {
      if (sourceId === targetId) return get(targetId);
      const target = get(targetId);
      const source = get(sourceId);
      if (!target || !source) return null;
      const swap = (id: string) => (id === sourceId ? targetId : id);
      dz.transaction((tx) => {
        tx.update(ingredient).set({ unitId: targetId }).where(eq(ingredient.unitId, sourceId)).run();
        tx.update(recipe).set({ yieldUnitId: targetId }).where(eq(recipe.yieldUnitId, sourceId)).run();
        tx.update(alternative).set({ basisUnitId: targetId }).where(eq(alternative.basisUnitId, sourceId)).run();
        tx.update(alternativeItem).set({ unitId: targetId }).where(eq(alternativeItem.unitId, sourceId)).run();
        tx.update(shoppingItem).set({ unitId: targetId }).where(eq(shoppingItem.unitId, sourceId)).run();
        tx.update(shoppingItemSource).set({ unitId: targetId }).where(eq(shoppingItemSource.unitId, sourceId)).run();

        const conversions = tx
          .select()
          .from(definitionConversion)
          .where(or(eq(definitionConversion.unitId, sourceId), eq(definitionConversion.toUnitId, sourceId)))
          .all();
        for (const row of conversions) {
          const unitId = swap(row.unitId);
          const toUnitId = swap(row.toUnitId);
          const twin =
            unitId !== toUnitId &&
            tx
              .select({ id: definitionConversion.id })
              .from(definitionConversion)
              .where(
                and(
                  eq(definitionConversion.definitionId, row.definitionId),
                  eq(definitionConversion.unitId, unitId),
                  eq(definitionConversion.toUnitId, toUnitId)
                )
              )
              .get();
          if (unitId === toUnitId || twin) tx.delete(definitionConversion).where(eq(definitionConversion.id, row.id)).run();
          else tx.update(definitionConversion).set({ unitId, toUnitId }).where(eq(definitionConversion.id, row.id)).run();
        }

        const packs = tx.select().from(definitionPack).where(eq(definitionPack.unitId, sourceId)).all();
        for (const row of packs) {
          const twin = tx
            .select({ id: definitionPack.id })
            .from(definitionPack)
            .where(and(eq(definitionPack.definitionId, row.definitionId), eq(definitionPack.unitId, targetId), eq(definitionPack.quantity, row.quantity)))
            .get();
          if (twin) tx.delete(definitionPack).where(eq(definitionPack.id, row.id)).run();
          else tx.update(definitionPack).set({ unitId: targetId }).where(eq(definitionPack.id, row.id)).run();
        }

        // A unit measured in the source is measured in the target; the target itself would point at itself, so loses it.
        tx.update(unit)
          .set({ standardUnitId: null, standardQuantity: null })
          .where(and(eq(unit.id, targetId), eq(unit.standardUnitId, sourceId)))
          .run();
        tx.update(unit).set({ standardUnitId: targetId }).where(eq(unit.standardUnitId, sourceId)).run();
        if (source.standardUnitId !== null && source.standardUnitId !== targetId)
          tx.update(unit)
            .set({ standardUnitId: source.standardUnitId, standardQuantity: source.standardQuantity })
            .where(and(eq(unit.id, targetId), isNull(unit.standardUnitId)))
            .run();
        tx.delete(unit).where(eq(unit.id, sourceId)).run();
      });
      return get(targetId);
    },
  };
}

export type UnitRepository = ReturnType<typeof unitRepository>;

/** The repository over the application database. Tests build their own with `unitRepository(db)`. */
export default lazy(getDb, unitRepository);
