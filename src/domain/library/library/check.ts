import { type Entry, isFoodEntry, parentOf } from "./entry";

/**
 * What is wrong with a set of entries, one line each; empty when nothing is.
 * The library is read-only and never revised in place, so what a test can
 * check, it checks: every slug unique and fit for an address, every name an
 * entry gives another resolving, a parent a family and no family its own
 * ancestor, a family's groups holding only its members, a table's rows as
 * wide as its columns, and no prose left blank. It cannot check that what
 * the prose says is true. Pure.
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

  for (const entry of entries) {
    filled(entry, entry.name, "the name");
    filled(entry, entry.summary, "the summary");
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
        filled(entry, entry.about, "about");
        const members = new Set(entries.filter((each) => parentOf(each) === entry.slug).map((each) => each.slug));
        for (const group of entry.groups ?? [])
          for (const member of group.members)
            if (!members.has(member)) problems.push(`${entry.slug}: group "${group.title}" holds "${member}", which is not a member`);
        break;
      }
      case "ingredient":
        filled(entry, entry.about, "about");
        filled(entry, entry.cooking, "cooking");
        filled(entry, entry.buying, "buying");
        for (const substitute of entry.substitutes ?? []) if (substitute.slug) resolves(entry, substitute.slug, "substitute");
        for (const month of entry.months ?? [])
          if (!Number.isInteger(month) || month < 1 || month > 12) problems.push(`${entry.slug}: ${month} is not a month`);
        if (new Set(entry.months ?? []).size !== (entry.months ?? []).length) problems.push(`${entry.slug}: a month is listed twice`);
        break;
      case "technique":
        filled(entry, entry.about, "about");
        filled(entry, entry.why, "why");
        filled(entry, entry.how, "how");
        filled(entry, entry.pitfalls, "pitfalls");
        for (const slug of entry.suits ?? []) resolves(entry, slug, "suits");
        break;
      case "equipment":
        filled(entry, entry.about, "about");
        filled(entry, entry.goodAt, "good at");
        filled(entry, entry.badAt, "bad at");
        filled(entry, entry.care, "care");
        break;
      case "table":
        if (entry.columns.length === 0) problems.push(`${entry.slug}: a table has columns`);
        if (entry.rows.length === 0) problems.push(`${entry.slug}: a table has rows`);
        entry.rows.forEach((row, index) => {
          if (row.length !== entry.columns.length) problems.push(`${entry.slug}: row ${index + 1} has ${row.length} cells for ${entry.columns.length} columns`);
        });
        break;
      case "calendar":
        break;
      case "term":
        filled(entry, entry.definition, "the definition");
        if (entry.see !== undefined) resolves(entry, entry.see, "see");
        break;
    }
  }
  return problems;
}
