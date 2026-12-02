import { type Entry, isFoodEntry, parentOf, sectionsOf } from "./entry";
import { isWorkKey } from "./works";

/**
 * What is wrong with a set of entries, one line each; empty when nothing is.
 * The library is read-only and never revised in place, so what a test can
 * check, it checks: every slug unique and fit for an address, every name an
 * entry gives another resolving, a parent a family and no family its own
 * ancestor, a family's groups holding only its members, a table's rows as
 * wide as its columns, no prose left blank, every section of an article
 * with something under its heading, and every entry citing at least one
 * work the bibliography holds, no place in one twice. It cannot check that what the
 * prose says is true. Pure.
 */
export function libraryProblems(entries: readonly Entry[]): string[] {
  const problems: string[] = [];
  const bySlug = new Map<string, Entry>();
  for (const entry of entries) {
    if (bySlug.has(entry.slug)) problems.push(`${entry.slug}: the slug is used twice`);
    bySlug.set(entry.slug, entry);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.slug)) problems.push(`${entry.slug}: a slug is lower case words joined by hyphens`);
  }
  const resolves = (from: Entry, slug: string, what: string) => {
    if (!bySlug.has(slug)) problems.push(`${from.slug}: ${what} "${slug}" is not an entry`);
  };
  const filled = (from: Entry, value: string | undefined, what: string) => {
    if (value !== undefined && value.trim() === "") problems.push(`${from.slug}: ${what} is blank`);
  };

  const practised = new Map<string, string>();
  for (const entry of entries) {
    filled(entry, entry.name, "the name");
    filled(entry, entry.summary, "the summary");
    filled(entry, entry.body, "the body");
    for (const section of sectionsOf(entry.body)) if (section.text === "") problems.push(`${entry.slug}: the section "${section.heading}" is empty`);
    if (entry.sources.length === 0) problems.push(`${entry.slug}: cites no source`);
    const cited = new Set<string>();
    for (const source of entry.sources) {
      if (!isWorkKey(source.work)) problems.push(`${entry.slug}: "${source.work}" is not in the bibliography`);
      // A work may be cited once for each chapter it is drawn on, never the same place twice.
      const at = `${source.work}|${source.where ?? ""}`;
      if (cited.has(at)) problems.push(`${entry.slug}: cites "${source.work}"${source.where ? ` at "${source.where}"` : ""} twice`);
      cited.add(at);
      filled(entry, source.where, "where in a source");
    }
    for (const practice of entry.practice ?? []) {
      // A dish is worked once, in the lesson it shows best; another lesson points to it.
      const dish = practice.name
        .toLowerCase()
        .replace(/[^a-z]+/g, " ")
        .trim();
      const first = practised.get(dish);
      if (first) problems.push(`${entry.slug}: "${practice.name}" is already practised in ${first}`);
      else practised.set(dish, entry.slug);
      filled(entry, practice.name, "a practice recipe's name");
      filled(entry, practice.shows, `what "${practice.name}" shows`);
      if (practice.ingredients.length === 0 || practice.steps.length === 0) problems.push(`${entry.slug}: "${practice.name}" needs ingredients and steps`);
      if (!Number.isInteger(practice.serves) || practice.serves < 1) problems.push(`${entry.slug}: "${practice.name}" serves a whole number`);
    }
    for (const row of entry.glance ?? []) {
      filled(entry, row.label, "a glance's label");
      filled(entry, row.value, `the glance's "${row.label}"`);
    }
    for (const slug of entry.related ?? []) resolves(entry, slug, "related");
    if ((entry.related ?? []).includes(entry.slug)) problems.push(`${entry.slug}: relates to itself`);

    const parent = parentOf(entry);
    if (parent !== undefined) {
      const found = bySlug.get(parent);
      if (!found) problems.push(`${entry.slug}: parent "${parent}" is not an entry`);
      else if (found.kind !== "family") problems.push(`${entry.slug}: parent "${parent}" is not a family`);
      // Up the tree from here must end, not come back round.
      const seen = new Set([entry.slug]);
      let up = found && parentOf(found);
      let at = parent;
      while (up !== undefined) {
        if (seen.has(at) || up === entry.slug) {
          problems.push(`${entry.slug}: is its own ancestor`);
          break;
        }
        seen.add(at);
        at = up;
        const next = bySlug.get(up);
        up = next && parentOf(next);
      }
    }
    if (isFoodEntry(entry)) for (const aka of entry.aka ?? []) filled(entry, aka, "a name it goes by");

    switch (entry.kind) {
      case "family": {
        const members = new Set(entries.filter((each) => parentOf(each) === entry.slug).map((each) => each.slug));
        for (const group of entry.groups ?? [])
          for (const member of group.members)
            if (!members.has(member)) problems.push(`${entry.slug}: group "${group.title}" holds "${member}", which is not a member`);
        break;
      }
      case "ingredient":
        for (const substitute of entry.substitutes ?? []) if (substitute.slug) resolves(entry, substitute.slug, "substitute");
        for (const month of entry.months ?? [])
          if (!Number.isInteger(month) || month < 1 || month > 12) problems.push(`${entry.slug}: ${month} is not a month`);
        if (new Set(entry.months ?? []).size !== (entry.months ?? []).length) problems.push(`${entry.slug}: a month is listed twice`);
        break;
      case "technique":
        for (const slug of entry.suits ?? []) resolves(entry, slug, "suits");
        break;
      case "essay":
      case "equipment":
      case "calendar":
        break;
      case "table":
        if (entry.columns.length === 0) problems.push(`${entry.slug}: a table has columns`);
        if (entry.rows.length === 0) problems.push(`${entry.slug}: a table has rows`);
        filled(entry, entry.notes, "the notes");
        entry.rows.forEach((row, index) => {
          if (row.length !== entry.columns.length) problems.push(`${entry.slug}: row ${index + 1} has ${row.length} cells for ${entry.columns.length} columns`);
        });
        break;
      case "term":
        if (entry.see !== undefined) resolves(entry, entry.see, "see");
        break;
    }
  }
  return problems;
}
