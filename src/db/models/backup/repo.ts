import type { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { asc, count, eq, isNotNull, max, sql } from "drizzle-orm";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import type { Backup, BackupCounts, BackupRecipe } from "../../../app/features/settings/model/backup";
import { backupFileName, type ImageKind, imageFileOf, imagePath } from "../../../app/features/settings/model/backup";
import { linksTo, printedWords } from "../../../domain/recipes/recipe";
import { lazy } from "../../../lib/lazy";
import { uniqueBackupPath } from "../../../server/core/backups";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { aisle } from "../aisle/schema";
import { cookSession } from "../cooking/schema";
import { definitionConversion, definitionPack, ingredientDefinition } from "../ingredientDefinition/schema";
import { definitionLibrary } from "../library/schema";
import { notebookNote } from "../notebook/schema";
import { mealPlanEntry } from "../plan/schema";
import { planRule, planSuggestion } from "../planner/schema";
import { insertAlternatives, readAlternatives } from "../recipe/alternatives";
import { selectFacets, writeFacets } from "../recipe/facets";
import { alternative, alternativeItem, ingredient, part, recipe, recipeFacet, recipeNote, recipeTag, step, stepIngredient } from "../recipe/schema";
import { insertStep } from "../recipe/steps";
import { shoppingItem, shoppingItemSource } from "../shopping/schema";
import { tag } from "../tag/schema";
import { lastMadeFrom } from "../timeline/repo";
import { timelineEvent } from "../timeline/schema";
import { unit } from "../unit/schema";
import { restoreGeneration } from "./schema";

/** Rows by a key, each group in the rows' order. */
function groupBy<T>(rows: readonly T[], key: (row: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const k = key(row);
    const group = groups.get(k);
    if (group) group.push(row);
    else groups.set(k, [row]);
  }
  return groups;
}

/** A backup's data without its envelope: what the database holds and a restore puts back. */
export type BackupBody = Omit<Backup, "garnish">;

/**
 * The household's data as one thing: read whole into the
 * backup's shape, or replaced whole by one. It is the one repository that
 * spans every domain's tables, because a backup and a restore are the one
 * operation that does. The push tables, `migration` and `seed_batch` are not
 * the household's and it never touches them.
 */
export function backupRepository(db: Database) {
  const dz = orm(db);

  /** Every recipe in the backup's shape, by name, with its children in their order. */
  function readRecipes(): BackupRecipe[] {
    const recipes = dz.select().from(recipe).orderBy(asc(recipe.name), asc(recipe.id)).all();
    const notes = groupBy(dz.select().from(recipeNote).orderBy(asc(recipeNote.position)).all(), (row) => row.recipeId);
    const tags = groupBy(
      dz
        .select({ recipeId: recipeTag.recipeId, tagId: recipeTag.tagId, name: tag.name })
        .from(recipeTag)
        .innerJoin(tag, eq(tag.id, recipeTag.tagId))
        .orderBy(asc(tag.name))
        .all(),
      (row) => row.recipeId
    );
    const parts = groupBy(dz.select().from(part).orderBy(asc(part.position)).all(), (row) => row.recipeId);
    const ingredients = groupBy(dz.select().from(ingredient).orderBy(asc(ingredient.position)).all(), (row) => row.partId);
    const steps = groupBy(dz.select().from(step).orderBy(asc(step.position)).all().map(printedWords), (row) => row.partId);
    const links = groupBy(dz.select().from(stepIngredient).orderBy(asc(stepIngredient.position)).all(), (row) => row.stepId);
    const alternatives = readAlternatives(
      dz,
      [...ingredients.values()].flat().map((i) => i.id)
    );

    return recipes.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      image: imagePath("recipe", row.image),
      rating: row.rating,
      favourite: row.favourite,
      facets: selectFacets(dz, row.id),
      equipment: row.equipment,
      keeping: row.keeping,
      recipeServings: row.servings,
      recipeYieldQuantity: row.yieldQuantity,
      yieldUnitId: row.yieldUnitId,
      recipeYield: row.yieldText,
      prepTime: row.prepMinutes,
      performTime: row.cookMinutes,
      sourceUrl: row.sourceUrl,
      tagIds: (tags.get(row.id) ?? []).map((link) => link.tagId),
      notes: (notes.get(row.id) ?? []).map((note) => ({ id: note.id, title: note.title, text: note.text })),
      parts: (parts.get(row.id) ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        ingredients: (ingredients.get(p.id) ?? []).map((i) => ({
          id: i.id,
          quantity: i.quantity,
          quantityMax: i.quantityMax,
          unitId: i.unitId,
          definitionId: i.definitionId,
          note: i.note,
          originalText: i.originalText,
          fixed: i.fixed,
          ...(i.noteIds && { noteIds: i.noteIds }),
          alternatives: alternatives.get(i.id) ?? [],
        })),
        steps: (steps.get(p.id) ?? []).map((s) => ({
          id: s.id,
          title: s.title,
          text: s.text,
          summary: s.summary,
          ingredientIds: (links.get(s.id) ?? []).map((link) => link.ingredientId),
          image: imagePath("step", s.image),
          actions: s.actions,
        })),
      })),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  }

  /** The stored file name a backup path names; the schema has already held it to its folder. */
  const fileOf = (kind: ImageKind, path: string | null): string | null => (path === null ? null : imageFileOf(kind, path));

  /**
   * Empty every household table. Children first, so no cascade is relied on.
   * A cooking session is not in a backup, but it names a recipe being
   * replaced, so a restore ends it rather than leave it pointing at a recipe
   * that may not be the same one. A week planned on its own is not in a
   * backup either, and is dropped for the same reason: its recipes
   * are the old library's. The setting itself (`plan_auto`) stays.
   */
  function clear(tx: ReturnType<typeof orm>): void {
    for (const table of [
      cookSession,
      planSuggestion,
      notebookNote,
      shoppingItemSource,
      shoppingItem,
      mealPlanEntry,
      timelineEvent,
      stepIngredient,
      step,
      alternativeItem,
      alternative,
      ingredient,
      part,
      recipeNote,
      recipeTag,
      recipeFacet,
      definitionConversion,
      definitionPack,
      definitionLibrary,
      ingredientDefinition,
      recipe,
      unit,
      aisle,
      tag,
      planRule,
    ])
      tx.delete(table).run();
  }

  return {
    /**
     * Everything the household made, in the backup's shape and its stable order
     * (by position where there is one, else name, else date; ids break ties),
     * so two reads of one database are equal. Images are paths in the backup.
     */
    read(): BackupBody {
      const conversions = groupBy(
        dz.select().from(definitionConversion).orderBy(asc(definitionConversion.unitId), asc(definitionConversion.toUnitId)).all(),
        (row) => row.definitionId
      );
      const packs = groupBy(dz.select().from(definitionPack).orderBy(asc(definitionPack.quantity), asc(definitionPack.id)).all(), (row) => row.definitionId);
      const links = new Map(
        dz
          .select()
          .from(definitionLibrary)
          .all()
          .map((row) => [row.definitionId, { entry: row.entry }])
      );
      const sources = groupBy(dz.select().from(shoppingItemSource).orderBy(asc(shoppingItemSource.id)).all(), (row) => row.itemId);

      return {
        aisles: dz.select().from(aisle).orderBy(asc(aisle.position), asc(aisle.name), asc(aisle.id)).all(),
        units: dz
          .select()
          .from(unit)
          .orderBy(asc(unit.name), asc(unit.id))
          .all()
          .map((row) => ({
            id: row.id,
            name: row.name,
            pluralName: row.pluralName,
            abbreviation: row.abbreviation,
            useAbbreviation: row.useAbbreviation,
            fraction: row.fraction,
            portion: row.portion,
            standardQuantity: row.standardQuantity,
            standardUnitId: row.standardUnitId,
          })),
        tags: dz.select().from(tag).orderBy(asc(tag.name), asc(tag.id)).all(),
        definitions: dz
          .select()
          .from(ingredientDefinition)
          .orderBy(asc(ingredientDefinition.name), asc(ingredientDefinition.id))
          .all()
          .map((row) => ({
            id: row.id,
            name: row.name,
            pluralName: row.pluralName,
            aliases: row.aliases,
            aisleId: row.aisleId,
            recipeId: row.recipeId,
            checkIn: row.checkIn,
            lastGotAt: row.lastGotAt,
            image: imagePath("definition", row.image),
            conversions: (conversions.get(row.id) ?? []).map((c) => ({
              id: c.id,
              unitId: c.unitId,
              quantity: c.quantity,
              toUnitId: c.toUnitId,
              toQuantity: c.toQuantity,
            })),
            packs: (packs.get(row.id) ?? []).map((p) => ({ id: p.id, quantity: p.quantity, unitId: p.unitId, name: p.name })),
            library: links.get(row.id) ?? null,
          })),
        recipes: readRecipes(),
        timeline: dz
          .select()
          .from(timelineEvent)
          .orderBy(asc(timelineEvent.occurredOn), asc(timelineEvent.createdAt), asc(timelineEvent.id))
          .all()
          .map((row) => ({
            id: row.id,
            recipeId: row.recipeId,
            occurredOn: row.occurredOn,
            message: row.message,
            image: imagePath("timeline", row.image),
            servings: row.servings,
            createdAt: row.createdAt,
          })),
        plan: dz
          .select()
          .from(mealPlanEntry)
          .orderBy(asc(mealPlanEntry.date), asc(mealPlanEntry.position), asc(mealPlanEntry.id))
          .all()
          .map((row) => ({
            id: row.id,
            date: row.date,
            position: row.position,
            meal: row.meal,
            recipeId: row.recipeId,
            text: row.text,
            servings: row.servings,
            choices: row.choices,
            addedToListAt: row.addedToListAt,
          })),
        shopping: dz
          .select()
          .from(shoppingItem)
          .orderBy(asc(shoppingItem.position), asc(shoppingItem.id))
          .all()
          .map((row) => ({
            id: row.id,
            position: row.position,
            quantity: row.quantity,
            unitId: row.unitId,
            definitionId: row.definitionId,
            text: row.text,
            ticked: row.ticked,
            assumed: row.assumed,
            gotBefore: row.gotBefore,
            wanted: row.wanted,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            sources: (sources.get(row.id) ?? []).map((s) => ({
              id: s.id,
              recipeId: s.recipeId,
              recipeName: s.recipeName,
              partName: s.partName,
              servings: s.servings,
              quantity: s.quantity,
              unitId: s.unitId,
              planDate: s.planDate,
            })),
          })),
        notebook: dz
          .select({ id: notebookNote.id, text: notebookNote.text, createdAt: notebookNote.createdAt, updatedAt: notebookNote.updatedAt })
          .from(notebookNote)
          .orderBy(asc(notebookNote.createdAt), asc(notebookNote.id))
          .all(),
        planRules: dz
          .select({ type: planRule.type, position: planRule.position, params: planRule.params, enabled: planRule.enabled })
          .from(planRule)
          .orderBy(asc(planRule.position), asc(planRule.type))
          .all(),
      };
    },

    /**
     * The database as it stood before a restore replaced it: a safety net to put back by hand, not a backup the household
     * chooses. A `VACUUM INTO` copy in `dir` (created if missing), consistent
     * even in WAL mode with other connections open; returns its path. A
     * second snapshot within the same second gets `-1`, `-2`… on its name.
     */
    snapshot(dir: string, now: Date = new Date()): string {
      mkdirSync(dir, { recursive: true });
      const path = uniqueBackupPath(dir, backupFileName(now, "pre-restore", "db"));
      db.prepare("VACUUM INTO ?").run(path);
      return path;
    },

    /** How many of each thing the database holds now: the "before" of the restore sheet. */
    counts(): BackupCounts {
      const rows = (table: SQLiteTable) => dz.select({ n: count() }).from(table).get()?.n ?? 0;
      const images =
        (dz.select({ n: count() }).from(recipe).where(isNotNull(recipe.image)).get()?.n ?? 0) +
        (dz.select({ n: count() }).from(step).where(isNotNull(step.image)).get()?.n ?? 0) +
        (dz.select({ n: count() }).from(timelineEvent).where(isNotNull(timelineEvent.image)).get()?.n ?? 0) +
        (dz.select({ n: count() }).from(ingredientDefinition).where(isNotNull(ingredientDefinition.image)).get()?.n ?? 0);
      return {
        recipes: rows(recipe),
        definitions: rows(ingredientDefinition),
        units: rows(unit),
        aisles: rows(aisle),
        tags: rows(tag),
        timeline: rows(timelineEvent),
        plan: rows(mealPlanEntry),
        shopping: rows(shoppingItem),
        planRules: rows(planRule),
        notebook: rows(notebookNote),
        images,
      };
    },

    /**
     * Replace the household's data with `body`, in one transaction: every
     * household table emptied, then the lists inserted in order with the two
     * back-references (`definition.recipeId`, `unit.standardUnitId`) set once every
     * row exists. `recipe.lastMade` is derived again from the timeline; restyle
     * originals are not in a backup and stay null. Throws, leaving the
     * database as it was, on anything SQLite refuses — the caller checks the
     * body first (`checkBackup`), so that is a bug, not a bad file.
     */
    replace(body: BackupBody): void {
      dz.transaction((tx) => {
        clear(tx as unknown as ReturnType<typeof orm>);

        for (const row of body.aisles) tx.insert(aisle).values(row).run();
        for (const { standardUnitId: _, ...row } of body.units) tx.insert(unit).values(row).run();
        for (const row of body.tags) tx.insert(tag).values(row).run();
        for (const { conversions, packs, library, recipeId: _, skipShopping, ...row } of body.definitions) {
          // On hand, as a backup from before check-ins said it, is the `never` check-in.
          tx.insert(ingredientDefinition)
            .values({ ...row, image: fileOf("definition", row.image), checkIn: row.checkIn ?? (skipShopping ? "never" : null) })
            .run();
          if (library) tx.insert(definitionLibrary).values({ definitionId: row.id, entry: library.entry }).run();
          for (const p of packs)
            tx.insert(definitionPack)
              .values({ ...p, definitionId: row.id })
              .run();
          for (const c of conversions)
            tx.insert(definitionConversion)
              .values({ ...c, definitionId: row.id })
              .run();
        }

        for (const r of body.recipes) {
          tx.insert(recipe)
            .values({
              id: r.id,
              slug: r.slug,
              name: r.name,
              description: r.description,
              image: fileOf("recipe", r.image),
              rating: r.rating,
              favourite: r.favourite,
              servings: r.recipeServings,
              yieldQuantity: r.recipeYieldQuantity,
              yieldUnitId: r.yieldUnitId,
              yieldText: r.recipeYield,
              prepMinutes: r.prepTime,
              cookMinutes: r.performTime,
              sourceUrl: r.sourceUrl,
              equipment: r.equipment,
              keeping: r.keeping,
              createdAt: r.createdAt,
              updatedAt: r.updatedAt,
            })
            .run();
          for (const tagId of r.tagIds) tx.insert(recipeTag).values({ recipeId: r.id, tagId }).run();
          writeFacets(tx, r.id, r.facets);
          const notes = new Set(r.notes.map((note) => note.id));
          r.notes.forEach((note, position) => {
            tx.insert(recipeNote)
              .values({ ...note, recipeId: r.id, position })
              .run();
          });
          // Every part's rows before any step: a step may link a row of another part.
          r.parts.forEach((p, partPosition) => {
            tx.insert(part).values({ id: p.id, recipeId: r.id, position: partPosition, name: p.name }).run();
            p.ingredients.forEach(({ alternatives, noteIds, ...i }, position) => {
              tx.insert(ingredient)
                .values({ ...i, ...linksTo(noteIds, (id) => notes.has(id)), partId: p.id, position })
                .run();
              insertAlternatives(tx, i.id, alternatives);
            });
          });
          const rows = new Set(r.parts.flatMap((p) => p.ingredients.map((i) => i.id)));
          r.parts.forEach((p) => {
            p.steps.forEach(({ ingredientIds, image, ...s }, position) => {
              // The words beside a step's actions are the print of the garnish that took the
              // backup. They are left behind rather than compared: a printer changed since
              // would read them as an edit, and the restore would lose the form.
              const words = s.actions?.length ? { text: "", summary: "" } : {};
              insertStep(tx, { ...s, ...words, image: fileOf("step", image), partId: p.id, position }, { rows, notes });
              ingredientIds.forEach((ingredientId, linkPosition) => {
                tx.insert(stepIngredient).values({ stepId: s.id, ingredientId, position: linkPosition }).run();
              });
            });
          });
        }

        for (const row of body.definitions)
          if (row.recipeId) tx.update(ingredientDefinition).set({ recipeId: row.recipeId }).where(eq(ingredientDefinition.id, row.id)).run();
        for (const row of body.units) if (row.standardUnitId) tx.update(unit).set({ standardUnitId: row.standardUnitId }).where(eq(unit.id, row.id)).run();

        for (const { image, ...row } of body.timeline)
          tx.insert(timelineEvent)
            .values({ ...row, image: fileOf("timeline", image) })
            .run();
        const latest = tx
          .select({ recipeId: timelineEvent.recipeId, on: max(timelineEvent.occurredOn) })
          .from(timelineEvent)
          .groupBy(timelineEvent.recipeId)
          .all();
        for (const { recipeId, on } of latest)
          tx.update(recipe)
            .set({ lastMade: lastMadeFrom(on) })
            .where(eq(recipe.id, recipeId))
            .run();

        for (const row of body.plan) tx.insert(mealPlanEntry).values(row).run();
        for (const { sources, ...row } of body.shopping) {
          tx.insert(shoppingItem).values(row).run();
          for (const source of sources)
            tx.insert(shoppingItemSource)
              .values({ ...source, itemId: row.id })
              .run();
        }
        for (const row of body.notebook) tx.insert(notebookNote).values(row).run();
        for (const row of body.planRules)
          tx.insert(planRule)
            .values({ ...row, params: row.params ?? {} })
            .run();
        tx.insert(restoreGeneration)
          .values({ id: 1, generation: 1 })
          .onConflictDoUpdate({ target: restoreGeneration.id, set: { generation: sql`${restoreGeneration.generation} + 1` } })
          .run();
      });
    },

    /** How many restores this database has had: what a device's queued shopping and notebook changes were made under, so a restore wipes them. */
    generation(): number {
      return dz.select({ generation: restoreGeneration.generation }).from(restoreGeneration).where(eq(restoreGeneration.id, 1)).get()?.generation ?? 0;
    },
  };
}

export type BackupRepository = ReturnType<typeof backupRepository>;

/** The repository over the application database. Tests and the CLIs build their own with `backupRepository(db)`. */
export default lazy(getDb, backupRepository);
