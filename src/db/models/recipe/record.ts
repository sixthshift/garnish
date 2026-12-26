import { and, asc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { metricAmount } from "../../../domain/recipes/form";
import {
  type Facets,
  linksTo,
  type ParsedRecipeInput,
  printedWords,
  type Recipe,
  type SubRecipe,
  storedWords,
  suggestLinks,
} from "../../../domain/recipes/recipe";
import { placesEveryRow, type RestyledLists, type RestyledPart } from "../../../domain/recipes/style";
import { Conflict } from "../../../server/core/errors";
import type { Db, Executor } from "../../connection/client";
import { nowUtc } from "../columns";
import type { DefinitionRepository } from "../ingredientDefinition/repo";
import { ingredientDefinition } from "../ingredientDefinition/schema";
import type { ReferenceReader } from "../references";
import { unit } from "../unit/schema";
import { writeFacets } from "./facets";
import { ingredient, part, recipe, recipeNote, type SourceAmount, type SourcePart, type SourceStep, step, stepIngredient } from "./schema";
import { insertStep, readSteps } from "./steps";

/** What the repository lends a record: its handle and the document read and write it already knows how to do. */
export type RecipeStorage = {
  dz: Db;
  definitions: DefinitionRepository;
  rowById: (id: string) => typeof recipe.$inferSelect | undefined;
  getById: (id: string) => Recipe | null;
  /** A fresh reader of unit and definition ids, one per document read. */
  references: () => ReferenceReader;
  slugFor: (name: string, ownId: string) => string;
  recipeValues: (doc: ParsedRecipeInput) => Partial<typeof recipe.$inferInsert>;
  writeChildren: (tx: Executor, recipeId: string, doc: ParsedRecipeInput) => void;
};

/** A layout with `change` over each of its steps. Pure. */
const withSteps = (layout: readonly SourcePart[], change: (step: SourceStep) => SourceStep): SourcePart[] =>
  layout.map((entry) => ({ ...entry, steps: entry.steps.map(change) }));

/**
 * One recipe by id, and everything done to it. Bound, not loaded: each method
 * goes to the database with the id, so two records for one id cannot disagree.
 * Callers that never hold the document (a heart tap on a card, a rating on the
 * page, an upload route) reach these through `recipes.ref(id)`.
 */
export function recipeRecord({ dz, definitions, rowById, getById, references, slugFor, recipeValues, writeChildren }: RecipeStorage, id: string) {
  /** The part ids of this recipe: what scopes a step-keyed operation to it. */
  const ownParts = () => dz.select({ id: part.id }).from(part).where(eq(part.recipeId, id));

  // ===========================================================================
  // The layout: what a restyle touches. Not a document write — it lays the
  // recipe's existing rows out in parts and swaps the steps, and nothing else,
  // so it does not go through `replace`, which would want a whole recipe and
  // rewrite quantities, alternatives, notes and tags on the way.
  // ===========================================================================

  /** One snapshot before any rows move, shared by the author copy and the rewrite. */
  function snapshot(tx: Executor) {
    const parts = tx.select({ id: part.id, name: part.name }).from(part).where(eq(part.recipeId, id)).orderBy(asc(part.position)).all();
    // A restyle numbers its ingredients in this order across all parts.
    const rows = tx
      .select({
        id: ingredient.id,
        partId: ingredient.partId,
        note: ingredient.note,
        definitionId: ingredient.definitionId,
        quantity: ingredient.quantity,
        quantityMax: ingredient.quantityMax,
        unitId: ingredient.unitId,
      })
      .from(ingredient)
      .innerJoin(part, eq(part.id, ingredient.partId))
      .where(eq(part.recipeId, id))
      .orderBy(asc(part.position), asc(ingredient.position))
      .all();
    return { parts, rows, ...readSteps(tx, id) };
  }

  type Snapshot = ReturnType<typeof snapshot>;

  function currentLayout({ parts, rows, stepRows }: Snapshot): SourcePart[] {
    const ingredients = Map.groupBy(rows, (row) => row.partId);
    const steps = Map.groupBy(stepRows, (row) => row.partId);
    return parts.map(({ id, name }) => {
      const own = ingredients.get(id) ?? [];
      return {
        name,
        rows: own.map((r) => r.id),
        notes: own.map((r) => r.note),
        steps: (steps.get(id) ?? []).map(({ title, text, summary, actions }) => ({ title, text, summary, ...(actions && { actions }) })),
      };
    });
  }

  /** The recipe's notes, in order. */
  const notesOf = (tx: Executor) =>
    tx
      .select({ id: recipeNote.id, title: recipeNote.title, text: recipeNote.text })
      .from(recipeNote)
      .where(eq(recipeNote.recipeId, id))
      .orderBy(asc(recipeNote.position))
      .all();

  /**
   * `notes` as the recipe's, in place of those it had. A line keeps its links to
   * those still here, and gains the notes `linkedBy` gives it, by its id.
   */
  function writeNotes(tx: Executor, notes: ReturnType<typeof notesOf>, linkedBy: ReadonlyMap<string, readonly string[]> = new Map()): void {
    tx.delete(recipeNote).where(eq(recipeNote.recipeId, id)).run();
    notes.forEach((note, position) => {
      tx.insert(recipeNote)
        .values({ ...note, recipeId: id, position })
        .run();
    });
    const here = new Set(notes.map((note) => note.id));
    const rows = tx.select({ id: ingredient.id, noteIds: ingredient.noteIds }).from(ingredient).where(inArray(ingredient.partId, ownParts())).all();
    for (const row of rows) {
      const { noteIds = null } = linksTo([...(row.noteIds ?? []), ...(linkedBy.get(row.id) ?? [])], (noteId) => here.has(noteId));
      tx.update(ingredient).set({ noteIds }).where(eq(ingredient.id, row.id)).run();
    }
  }

  /** An amount as a restyle writes it, in metric; null for one that is metric or no measure, or whose metric unit the household has taken away. */
  function inMetric(tx: Executor, { quantity, quantityMax, unitId }: SourceAmount): SourceAmount | null {
    const named = unitId === null ? undefined : tx.select({ name: unit.name }).from(unit).where(eq(unit.id, unitId)).get();
    const metric = named && metricAmount(quantity, quantityMax, named.name);
    const to = metric && tx.select({ id: unit.id }).from(unit).where(sql`lower(${unit.name}) = ${metric.unit}`).get();
    return metric && to ? { quantity: metric.quantity, quantityMax: metric.quantityMax, unitId: to.id } : null;
  }

  /**
   * Every row in an imperial unit put in metric, and the author's layout with
   * the amounts those rows had, which is what `restore` puts back. A row added
   * since the layout was kept goes under its last part.
   */
  function putInMetric(tx: Executor, rows: Snapshot["rows"], kept: readonly SourcePart[]): SourcePart[] {
    const layout = kept.map((entry) => ({ ...entry, amounts: { ...entry.amounts } }));
    for (const { id: rowId, quantity, quantityMax, unitId } of rows) {
      const metric = inMetric(tx, { quantity, quantityMax, unitId });
      if (metric === null) continue;
      tx.update(ingredient).set(metric).where(eq(ingredient.id, rowId)).run();
      const home = layout.find((entry) => entry.rows.includes(rowId)) ?? layout.at(-1);
      if (home) home.amounts[rowId] = { quantity, quantityMax, unitId };
    }
    return layout.map(({ amounts, ...entry }) => (Object.keys(amounts).length === 0 ? entry : { ...entry, amounts }));
  }

  /** The author's amounts put back, but on a row whose amount has been changed since the restyle, which is the household's. */
  function putBack(tx: Executor, rows: Snapshot["rows"], kept: readonly SourcePart[]): void {
    const now = new Map(rows.map((row) => [row.id, row]));
    for (const [rowId, amount] of kept.flatMap((entry) => Object.entries(entry.amounts ?? {}))) {
      const row = now.get(rowId);
      const metric = inMetric(tx, amount);
      if (row && metric && row.quantity === metric.quantity && row.quantityMax === metric.quantityMax && row.unitId === metric.unitId)
        tx.update(ingredient).set(amount).where(eq(ingredient.id, rowId)).run();
    }
  }

  /** The author's layout as `source_parts` keeps it, each step with the words it reads as; null when nothing is kept. */
  const keptParts = (row: typeof recipe.$inferSelect | undefined): SourcePart[] | null => (row?.sourceParts ? withSteps(row.sourceParts, printedWords) : null);

  /**
   * Lay the recipe out as `layout`: its parts in that order under those names,
   * each holding those rows with those notes, and those steps with fresh ids.
   * Every row of the recipe must be in `layout` exactly once — a part left
   * with a row in it would take the row with it when it goes — which the
   * callers make sure of.
   *
   * A part keeps its id where one of the old parts has its name, then where
   * one is still unused, so a restyle that only rewrote steps leaves every
   * part as it was; a part left over is deleted. Rows keep their ids, so their
   * quantities, alternatives and shopping history stay theirs.
   *
   * The links are made again: a step row is deleted, so its `step_ingredient`
   * rows cascade away. A step with actions links the rows they use, in order.
   * For one in words, `suggestLinks` runs over each part's new steps with
   * the whole recipe's rows — the same matcher the editor and the importer use, which is the
   * best available answer for a sentence nobody has linked by hand. A step
   * the layout keeps word for word keeps its row instead: its id, its photo,
   * its actions and the links it had. A step rewritten in the same place — the part
   * kept, its step count unchanged — keeps its id and photo with fresh links.
   * Any other step is new, and a photo on a step that went is no longer named
   * (the caller deletes the file once nothing names it).
   */
  function layOut(tx: Executor, before: Snapshot, layout: readonly SourcePart[]): void {
    const { parts: old, stepRows: oldSteps, linksByStep: oldLinks } = before;
    const fold = (name: string) => name.trim().toLowerCase();
    const free = new Set(old.map((row) => row.id));
    const byName = layout.map((entry) => {
      const match = old.find((row) => free.has(row.id) && fold(row.name) === fold(entry.name));
      if (match) free.delete(match.id);
      return match?.id;
    });
    const partIds = byName.map((matched) => {
      if (matched !== undefined) return matched;
      const reused = old.find((row) => free.has(row.id));
      if (reused === undefined) return crypto.randomUUID();
      free.delete(reused.id);
      return reused.id;
    });

    // Positions are unique within a recipe and within a part, so everything
    // steps aside to a negative place first and then takes its own.
    for (const [i, row] of old.entries())
      tx.update(part)
        .set({ position: -(i + 1) })
        .where(eq(part.id, row.id))
        .run();
    for (const [i, row] of before.rows.entries())
      tx.update(ingredient)
        .set({ position: -(i + 1) })
        .where(eq(ingredient.id, row.id))
        .run();

    layout.forEach((entry, position) => {
      const partId = partIds[position]!;
      if (old.some((row) => row.id === partId)) tx.update(part).set({ position, name: entry.name }).where(eq(part.id, partId)).run();
      else tx.insert(part).values({ id: partId, recipeId: id, position, name: entry.name }).run();
      entry.rows.forEach((rowId, i) => {
        tx.update(ingredient)
          .set({ partId, position: i, note: entry.notes[i] ?? "" })
          .where(eq(ingredient.id, rowId))
          .run();
      });
    });
    for (const partId of free) tx.delete(part).where(eq(part.id, partId)).run(); // its steps cascade; its rows have all moved

    const definitionByIngredient = new Map(before.rows.map((row) => [row.id, row.definitionId]));
    const laidOut = layout.map((entry) =>
      entry.rows.map((rowId) => {
        const definitionId = definitionByIngredient.get(rowId) ?? null;
        return { id: rowId, definition: definitionId === null ? null : (definitions.get(definitionId) ?? null) };
      })
    );
    // Every old step goes first, so a kept id is free to be inserted again in
    // whichever part it now sits; links cascade from the step.
    for (const partId of partIds) tx.delete(step).where(eq(step.partId, partId)).run();
    const words = (text: string) => text.trim().replace(/\s+/g, " ");
    const unused = new Set(oldSteps.map((s) => s.id));
    /** The old step a new one keeps: the same words anywhere, else the same place in a kept part of as many steps. */
    const keptStep = (partId: string, stepPosition: number, count: number, text: string) => {
      const same = oldSteps.find((s) => unused.has(s.id) && words(s.text) === words(text) && words(text) !== "");
      if (same) {
        unused.delete(same.id);
        return { ...same, links: oldLinks.get(same.id) ?? null };
      }
      const siblings = oldSteps.filter((s) => s.partId === partId);
      const placed = siblings.length === count ? siblings[stepPosition] : undefined;
      if (placed && unused.has(placed.id)) {
        unused.delete(placed.id);
        return { ...placed, actions: null, links: null };
      }
      return null;
    };

    const notes = new Set(notesOf(tx).map((note) => note.id));
    layout.forEach((entry, position) => {
      const partId = partIds[position]!;
      // The linker reads the label and the supporting line with the text: a row
      // named only in a step's label is still a row that step uses. Its own
      // part's rows first, then the rest of the recipe's.
      const linked = suggestLinks(
        {
          ingredients: laidOut[position]!,
          steps: entry.steps.map((s) => ({
            id: crypto.randomUUID(),
            text: [s.title, s.text, s.summary].filter((text) => text.trim() !== "").join(" "),
            ingredientIds: [] as string[],
          })),
        },
        laidOut.flatMap((own, i) => (i === position ? [] : own))
      );
      linked.forEach((s, stepPosition) => {
        const written = entry.steps[stepPosition]!;
        const kept = keptStep(partId, stepPosition, entry.steps.length, written.text);
        const stepId = kept?.id ?? s.id;
        insertStep(
          tx,
          {
            id: stepId,
            partId,
            position: stepPosition,
            title: written.title,
            text: written.text,
            summary: written.summary,
            image: kept?.image ?? null,
            actions: written.actions ?? kept?.actions ?? null,
          },
          { rows: definitionByIngredient, notes }
        );
        const used = written.actions && [...new Set(written.actions.flatMap((action) => action.uses.map((use) => use.ingredientId)))];
        const links = (kept?.links ?? used ?? s.ingredientIds).filter((ingredientId) => definitionByIngredient.has(ingredientId));
        links.forEach((ingredientId, i) => {
          tx.insert(stepIngredient).values({ stepId, ingredientId, position: i }).run();
        });
      });
    });
  }

  // ===========================================================================
  // The record.
  // ===========================================================================

  return {
    id,

    /**
     * Replace the recipe with `doc`, keeping its id, slug, created_at and
     * last-made date (only a logged cook moves that, `timelineRepository`).
     * Children are deleted and re-inserted in the same transaction. Null when the id is unknown.
     *
     * With `expectedUpdatedAt` — the stamp of the copy the caller edited — a
     * recipe saved since then is not overwritten: a `Conflict` is thrown and
     * nothing changes. Writers that adjust the recipe as it stands rather than
     * saving a copy opened earlier pass none: the cook review and the MCP
     * connector, whose edits are adjustments made along the way, so the latest
     * one stands.
     */
    replace(doc: ParsedRecipeInput, expectedUpdatedAt?: string): Recipe | null {
      const current = rowById(id);
      if (!current) return null;
      if (expectedUpdatedAt !== undefined && current.updatedAt !== expectedUpdatedAt) throw new Conflict();
      const { lastMade: _lastMade, ...values } = recipeValues(doc);
      dz.transaction((tx) => {
        // Mealie: the slug follows the name only when the name changes.
        const slug = current.name === doc.name ? current.slug : slugFor(doc.name, id);
        tx.update(recipe)
          .set({ slug, ...values, updatedAt: nowUtc })
          .where(eq(recipe.id, id))
          .run();
        writeChildren(tx, id, doc);
      });
      return getById(id);
    },

    /** Set the favourite flag alone. Nothing else changes, `updated_at` included. True when the id exists. */
    favourite: (favourite: boolean): boolean => dz.update(recipe).set({ favourite }).where(eq(recipe.id, id)).returning({ id: recipe.id }).all().length > 0,

    /**
     * Set the facets alone, every layer (an empty layer clears it). Nothing
     * else changes, `updated_at` included, as with the favourite flag. True when the id exists.
     */
    facets: (facets: Facets): boolean => {
      if (!rowById(id)) return false;
      dz.transaction((tx) => writeFacets(tx, id, facets));
      return true;
    },

    /** Set the rating alone (null clears it), and touch `updated_at`. True when the id exists. */
    rate: (rating: number | null): boolean =>
      dz.update(recipe).set({ rating, updatedAt: nowUtc }).where(eq(recipe.id, id)).returning({ id: recipe.id }).all().length > 0,

    /** Set the image file name alone (null clears it), and touch `updated_at`. True when the id exists. */
    setImage: (image: string | null): boolean =>
      dz.update(recipe).set({ image, updatedAt: nowUtc }).where(eq(recipe.id, id)).returning({ id: recipe.id }).all().length > 0,

    /**
     * Lay the recipe out as the accepted restyle: `parts` in their order, each
     * holding the rows it names — by their place in the recipe's rows read
     * part by part from 0 — with a note each, and its steps. Every row must be
     * named exactly once; anything else is a broken answer and throws rather
     * than guessing where a row was meant to go. A step's actions name the rows
     * they use the same way, and a use of a row there is not is dropped. The
     * recipe's equipment and keeping become `lists`'; without them they stay.
     * `lists.notes` are what an import left of the author's notes, which are kept whole in `source_lists`, each with the rows that point at it.
     * With `expectedUpdatedAt`, the stamp of the copy the parts were made from, a
     * recipe saved since is refused as `replace` refuses one, since its rows may
     * have moved. Null when the id is unknown.
     *
     * The first restyle keeps the recipe as it stands in `source_parts`, and
     * its equipment and keeping in `source_lists`; a later one leaves what is
     * there, so "the original" stays the author's rather than becoming the
     * last rewrite. A row in ounces or another imperial unit is put in metric,
     * as the form's words are, and the amount it had is kept with the layout.
     */
    restyle(parts: readonly RestyledPart[], lists?: RestyledLists, expectedUpdatedAt?: string): Recipe | null {
      const current = rowById(id);
      if (!current) return null;
      if (expectedUpdatedAt !== undefined && current.updatedAt !== expectedUpdatedAt) throw new Conflict();
      dz.transaction((tx) => {
        const before = snapshot(tx);
        const { rows } = before;
        if (!placesEveryRow(rows.length, parts)) {
          throw new Error(`The restyle does not place each of the recipe's ${rows.length} ingredient rows exactly once, so nothing was changed`);
        }
        const author = current.sourceParts ?? withSteps(currentLayout(before), (s) => (s.actions ? { ...s, text: "", summary: "" } : s));
        tx.update(recipe)
          .set({ sourceParts: putInMetric(tx, rows, author) })
          .where(eq(recipe.id, id))
          .run();
        // A part with no ingredients has no row to tell a restore whose it is, so each one this restyle leaves is named,
        // but for one the household had made that way itself.
        const { equipment, keeping } = current.sourceLists ?? current;
        const left = lists?.notes?.map(({ id: noteId = crypto.randomUUID(), title, text }) => ({ id: noteId, title, text }));
        const kept = current.sourceLists;
        const authorNotes = left
          ? { notes: kept?.notes ?? notesOf(tx), leftNotes: left.map((note) => note.id) }
          : { notes: kept?.notes, leftNotes: kept?.leftNotes };
        if (left) {
          const links = lists!.notes!.flatMap(({ rows: at = [] }, i) => at.flatMap((row) => (rows[row] ? [[rows[row].id, left[i]!.id] as const] : [])));
          writeNotes(tx, left, new Map(rows.map((row) => [row.id, links.flatMap(([rowId, noteId]) => (rowId === row.id ? [noteId] : []))])));
        }
        const earlier = current.sourceLists?.madeParts ?? [];
        const holding = new Set(rows.map((row) => row.partId));
        const theirs = new Set(before.parts.filter(({ id, name }) => !holding.has(id) && !earlier.includes(name)).map(({ name }) => name.trim().toLowerCase()));
        const made = parts.filter(({ name, rows }) => rows.length === 0 && !theirs.has(name.trim().toLowerCase()));
        tx.update(recipe)
          .set({ sourceLists: { equipment, keeping, madeParts: made.map(({ name }) => name), ...authorNotes } })
          .where(eq(recipe.id, id))
          .run();
        layOut(
          tx,
          before,
          parts.map((p) => ({
            name: p.name,
            rows: p.rows.map((row) => rows[row]!.id),
            notes: [...p.notes],
            steps: p.steps.map(({ actions, ...words }) => {
              const form = actions?.map((action) => ({
                ...action,
                uses: action.uses.flatMap(({ row, portion }) => (rows[row] ? [{ ingredientId: rows[row].id, portion }] : [])),
              }));
              // Read as it will be stored and printed, since a caller sends '' for a form's words.
              const step = printedWords({ ...words, ...storedWords({ ...words, actions: form ?? null }) });
              return { ...step, actions: step.actions ?? undefined };
            }),
          }))
        );
        tx.update(recipe)
          .set({ ...(lists && { equipment: [...lists.equipment], keeping: [...lists.keeping] }), restyledAt: nowUtc, updatedAt: nowUtc })
          .where(eq(recipe.id, id))
          .run();
      });
      return getById(id);
    },

    /**
     * The recipe's parts as the author left them, or null when it was never
     * restyled and they are the parts it has. What the restyle lab rebuilds a
     * recipe from, so a rewrite is always tried against the original.
     */
    authorParts(): SourcePart[] | null {
      return keptParts(rowById(id));
    },

    /** The equipment and keeping the author's recipe had, or null when nothing is kept. */
    authorLists(): RestyledLists | null {
      return rowById(id)?.sourceLists ?? null;
    },

    /**
     * Put the author's recipe back: the parts as `source_parts` kept them,
     * their rows, notes and steps, and the amounts a restyle put in metric; the column goes back to NULL and the stamp
     * is cleared, so the page stops saying "Restyled" and a later restyle
     * starts from the original again. A row the recipe no longer has is
     * skipped; a part added since, under a new name and holding only new rows,
     * stays as it is at the end; and any other row added since goes to the
     * author's part of its part's name, or to the last. The equipment and
     * keeping go back to what they were before the restyle, and so do the author's notes an import shared out, before any added since; they stay as they
     * are for a recipe restyled before they were kept. Null when the id is
     * unknown; harmless when nothing was restyled.
     */
    restore(): Recipe | null {
      const current = rowById(id);
      if (!current) return null;
      const kept = keptParts(current);
      const lists = current.sourceLists;
      dz.transaction((tx) => {
        // The author's notes whole again, then those the household has added since. Before the steps, whose links are held to them.
        if (lists?.notes) {
          const theirs = new Set([...lists.notes.map((note) => note.id), ...(lists.leftNotes ?? [])]);
          writeNotes(tx, [...lists.notes, ...notesOf(tx).filter((note) => !theirs.has(note.id))]);
        }
        if (kept !== null && kept.length > 0) {
          const before = snapshot(tx);
          const { rows } = before;
          const present = new Set(rows.map((row) => row.id));
          const layout = kept.map((entry) => {
            const at = entry.rows.flatMap((rowId, i) => (present.has(rowId) ? [i] : []));
            return { ...entry, rows: at.map((i) => entry.rows[i]!), notes: at.map((i) => entry.notes[i] ?? "") };
          });
          const placed = new Set(layout.flatMap((entry) => entry.rows));
          // A part added since the restyle — a name the author's recipe never had,
          // holding only rows it never had — is the household's, and stays as it is. One with no
          // rows that the restyle made, "To serve", goes with it.
          const made = new Set(current.sourceLists?.madeParts);
          const keptNames = new Set(layout.map((entry) => entry.name.trim().toLowerCase()));
          for (const added of currentLayout(before)) {
            if (keptNames.has(added.name.trim().toLowerCase()) || added.rows.some((rowId) => placed.has(rowId))) continue;
            if (added.rows.length === 0 && made.has(added.name)) continue;
            layout.push(added);
            for (const rowId of added.rows) placed.add(rowId);
          }
          const names = new Map(before.parts.map((row) => [row.id, row.name.trim().toLowerCase()]));
          for (const row of rows) {
            if (placed.has(row.id)) continue;
            const home = layout.find((entry) => entry.name.trim().toLowerCase() === names.get(row.partId)) ?? layout[layout.length - 1]!;
            home.rows.push(row.id);
            home.notes.push(row.note);
          }
          layOut(tx, before, layout);
          putBack(tx, rows, kept);
        }
        tx.update(recipe)
          .set({
            ...(lists && { equipment: lists.equipment, keeping: lists.keeping }),
            sourceParts: null,
            sourceLists: null,
            restyledAt: null,
            updatedAt: nowUtc,
          })
          .where(eq(recipe.id, id))
          .run();
      });
      return getById(id);
    },

    // --- Steps, by step id ----------------------------------------------------
    // A step is addressed on its own by the photo upload; both ask only within
    // this recipe's parts, so a step id from another recipe is "not found".

    /** Does this recipe have that step? What the upload route asks before writing a file. */
    hasStep: (stepId: string): boolean =>
      dz
        .select({ id: step.id })
        .from(step)
        .where(and(eq(step.id, stepId), inArray(step.partId, ownParts())))
        .all().length > 0,

    /** One step's image file name, or null when it has none or is not this recipe's. */
    stepImage: (stepId: string): string | null =>
      dz
        .select({ image: step.image })
        .from(step)
        .where(and(eq(step.id, stepId), inArray(step.partId, ownParts())))
        .get()?.image ?? null,

    /**
     * Set one step's image file name (null clears it), leaving the recipe's
     * `updated_at` alone: the photo is stored beside the document, not by it,
     * and the document keeps the name so the next save re-inserts it.
     * True when this recipe has the step.
     */
    setStepImage: (stepId: string, image: string | null): boolean =>
      dz
        .update(step)
        .set({ image })
        .where(and(eq(step.id, stepId), inArray(step.partId, ownParts())))
        .returning({ id: step.id })
        .all().length > 0,

    // --- Sub-recipes ------------------------------------------------------------

    /**
     * The recipes this recipe's ingredients are made by — each definition's
     * `recipe_id`, followed — as the link-and-scale facts a row needs: the slug
     * to link to, and the yield to derive a servings hint from. One query for
     * the whole recipe, by name; a recipe with no sub-recipes gets an empty list.
     */
    subRecipes(): SubRecipe[] {
      const refs = references();
      const made = dz
        .select({ id: ingredientDefinition.recipeId })
        .from(ingredient)
        .innerJoin(part, eq(part.id, ingredient.partId))
        .innerJoin(ingredientDefinition, eq(ingredientDefinition.id, ingredient.definitionId))
        .where(and(eq(part.recipeId, id), isNotNull(ingredientDefinition.recipeId)));
      return dz
        .select({
          id: recipe.id,
          slug: recipe.slug,
          name: recipe.name,
          recipeServings: recipe.servings,
          recipeYieldQuantity: recipe.yieldQuantity,
          yieldUnitId: recipe.yieldUnitId,
        })
        .from(recipe)
        .where(inArray(recipe.id, made))
        .orderBy(sql`${recipe.name} COLLATE NOCASE`)
        .all()
        .map(({ yieldUnitId, ...rest }) => ({ ...rest, yieldUnit: refs.unit(yieldUnitId) }));
    },
  };
}

export type RecipeRecord = ReturnType<typeof recipeRecord>;
