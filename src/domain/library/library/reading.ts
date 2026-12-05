// How the library is read through (decisions.md row 237): where an entry
// sits in its chapter and what comes either side of it, how long it takes
// to read, what a chapter holds, and the parts the chapters fall into. Pure,
// over the contents and the catalogue.

import type { Catalogue } from "./catalogue";
import { type Chapter, CONTENTS, type ContentsItem } from "./contents";
import type { AnyEntry, Entry, EntryInfo } from "./entry";

/** Words read in a minute, for an article's reading time. */
const WORDS_A_MINUTE = 230;

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** How long an entry takes to read, in whole minutes, at least one: its article and its practice recipes. The index has it counted already. */
export function minutesToRead(entry: AnyEntry): number {
  if ("minutes" in entry) return entry.minutes;
  const practice = (entry.practice ?? []).map((each) => [each.shows, ...each.ingredients, ...each.steps].join(" ")).join(" ");
  return Math.max(1, Math.round(wordCount(`${entry.body} ${practice}`) / WORDS_A_MINUTE));
}

/** How many practice recipes an entry ends in, from the index's count or the entry written out. */
export const practicesOf = (entry: AnyEntry): number => ("practices" in entry ? entry.practices : (entry.practice?.length ?? 0));

/** Whether an entry is a lesson: one whose article ends in recipes to practise it. */
export const isLesson = (entry: AnyEntry) => practicesOf(entry) > 0;

/** An entry as the index holds it (`EntryInfo`): its article and practice left for its file to load, what they count kept. Pure. */
export function infoOf(entry: Entry, file: string): EntryInfo {
  const { body: _body, practice: _practice, ...fields } = entry;
  return { ...fields, minutes: minutesToRead(entry), practices: practicesOf(entry), file } as EntryInfo;
}

/** A chapter's items that are numbered and read in order: everything but its terms, which it keeps as a glossary. */
export const readingOrder = (chapter: Chapter): ContentsItem[] => chapter.items.filter((each) => each.kind !== "term");

/** An item's number within its chapter, "3.13", or undefined for a term. */
export function numberOf(chapter: Chapter, slug: string): string | undefined {
  const index = readingOrder(chapter).findIndex((each) => each.slug === slug);
  return index < 0 ? undefined : `${chapter.number}.${index + 1}`;
}

export type Place = {
  chapter: Chapter;
  /** "3.13"; undefined for a term, which the chapter keeps unnumbered. */
  number?: string;
  /** The written entries either side of it in the chapter's reading order. */
  previous?: EntryInfo;
  next?: EntryInfo;
};

/**
 * Where an entry is read: the chapter that names it and its place in it, or,
 * for a member the contents reach only through its family (a cut under
 * Beef), its family's chapter with no number or neighbours of its own.
 * Undefined for an entry no chapter reaches.
 */
export function placeOf(slug: string, catalogue: Catalogue, chapters: readonly Chapter[] = CONTENTS): Place | undefined {
  const chapter = chapters.find((each) => each.items.some((item) => item.slug === slug));
  if (!chapter) {
    const up = [...catalogue.trail(slug)].reverse().find((each) => chapters.some((c) => c.items.some((item) => item.slug === each.slug)));
    const home = up && chapters.find((each) => each.items.some((item) => item.slug === up.slug));
    return home ? { chapter: home } : undefined;
  }
  const order = readingOrder(chapter).filter((each) => catalogue.get(each.slug) !== undefined);
  const at = order.findIndex((each) => each.slug === slug);
  const neighbour = (index: number) => {
    const item = order[index];
    return item ? catalogue.get(item.slug) : undefined;
  };
  return {
    chapter,
    number: numberOf(chapter, slug),
    previous: at < 0 ? undefined : neighbour(at - 1),
    next: at < 0 ? undefined : neighbour(at + 1),
  };
}

export type ChapterStats = {
  /** Its written entries. */
  articles: number;
  /** Those that are lessons, with recipes to practise. */
  lessons: number;
  recipes: number;
  /** Reading time for the whole chapter, in minutes. */
  minutes: number;
};

/** What a chapter holds, for its tile and its opener. Pure. */
export function chapterStats<E extends AnyEntry>(chapter: Chapter, catalogue: Catalogue<E>): ChapterStats {
  const entries = chapter.items.map((each) => catalogue.get(each.slug)).filter((each): each is E => each !== undefined);
  return {
    articles: entries.length,
    lessons: entries.filter(isLesson).length,
    recipes: entries.reduce((n, each) => n + practicesOf(each), 0),
    minutes: entries.reduce((n, each) => n + minutesToRead(each), 0),
  };
}

/** The first entry of a chapter to read, for its "Start with". */
export function firstToRead<E extends AnyEntry>(chapter: Chapter, catalogue: Catalogue<E>): E | undefined {
  for (const each of readingOrder(chapter)) {
    const entry = catalogue.get(each.slug);
    if (entry) return entry;
  }
  return undefined;
}

/** "45 min", "1 h 35 min", "2 h": a reading time, to five minutes past the hour. Pure. */
export function readingTime(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = Math.round((minutes % 60) / 5) * 5;
  const hours = Math.floor(minutes / 60) + (rest === 60 ? 1 : 0);
  return rest === 0 || rest === 60 ? `${hours} h` : `${hours} h ${rest} min`;
}

/**
 * The parts the chapters fall into on the contents page, as a textbook's
 * contents are grouped; the chapters keep their numbers and order. Every
 * chapter is in one part (`partsProblems`).
 */
export const PARTS: readonly { title: string; chapters: readonly number[] }[] = [
  { title: "Foundations", chapters: [1, 2, 3] },
  { title: "Ingredients and what is made from them", chapters: [4, 5, 6, 7, 8, 9, 10] },
  { title: "Baking, flavour, keeping and drinks", chapters: [11, 12, 13, 16] },
  { title: "For looking up", chapters: [14, 15] },
];

/** A chapter in no part, or in two, or a part naming a chapter there is not. Pure. */
export function partsProblems(parts: typeof PARTS, chapters: readonly Chapter[] = CONTENTS): string[] {
  const problems: string[] = [];
  const seen = new Set<number>();
  for (const part of parts)
    for (const number of part.chapters) {
      if (seen.has(number)) problems.push(`chapter ${number} is in two parts`);
      seen.add(number);
      if (!chapters.some((each) => each.number === number)) problems.push(`${part.title}: there is no chapter ${number}`);
    }
  for (const chapter of chapters) if (!seen.has(chapter.number)) problems.push(`chapter ${chapter.number} is in no part`);
  return problems;
}
