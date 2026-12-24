// What a restyle must carry beyond its numbers: the conditions that decide whether a step is done at all, and the words the author used to say what to do.

/**
 * A condition as the check reads it: the marker it is compared on, the
 * author's words for the report to show, the clause that is its own, and the
 * sentence it was said in, with what stands `before` the marker in it and what
 * comes `after` the clause, and the sentence `earlier` and the text `later`.
 * `setOff` is a clause a comma ends. `brief` is one from a summary of the
 * method the author gives in full as well.
 */
export type Condition = {
  marker: string;
  phrase: string;
  clause: string;
  sentence: string;
  before: string;
  after: string;
  earlier: string;
  later: string;
  setOff: boolean;
  brief: boolean;
};

/**
 * The words that open a clause deciding whether, or how long, something is
 * done. Longest first, so "or until" is read as itself rather than as an
 * "until" — though an "until" answers it (`answers`).
 */
const MARKERS = ["as soon as", "or until", "in case", "otherwise", "unless", "until", "while", "once", "when", "if"] as const;

/**
 * Whether a rewritten marker carries an original one: the same marker, or an
 * "until" for an "or until". "Cook for 2 hours or until tender" rewritten cue
 * first is "cook until tender, 2 hours" — the house style's order — and the
 * second stopping point is the time, which the facts check already holds the
 * rewrite to. Pure.
 */
function answers(original: string, rewritten: string): boolean {
  return rewritten === original || (original === "or until" && rewritten === "until");
}

/** How many words of the author's clause the report shows after the marker. */
const PHRASE_WORDS = 6;

const MARKER = new RegExp(String.raw`(?<![\p{L}])(${MARKERS.join("|")})(?![\p{L}])`, "giu");

/** A text's sentences, a line of a list being one. */
export function sentencesOf(text: string): string[] {
  return text.split(/(?<=[.!?])\s+|\n+/u).filter((sentence) => sentence.trim() !== "");
}

/** Where a clause leads its sentence, or is set off by a comma, so that its own comma ends it: "once thickened, serve". */
const SET_OFF = /(?:^[\s\-*]*|[,;:(–—]\s*)$/u;

/**
 * Every condition in the prose, in reading order, each with the clause that
 * follows it cut at the first sentence break, closing bracket, or
 * `PHRASE_WORDS` words — the bracket because an author's aside is where a
 * condition most often hides, and "if using) and simmer for 5 minutes" names
 * the wrong thing. `brief` says the prose sums up a method given in full. Pure.
 */
export function conditionsOf(prose: readonly string[], brief = false): Condition[] {
  const found: Condition[] = [];
  for (const [t, text] of prose.entries()) {
    const sentences = sentencesOf(text);
    for (const [s, sentence] of sentences.entries()) {
      for (const match of sentence.matchAll(MARKER)) {
        const marker = match[1]!.toLowerCase().replace(/\s+/gu, " ");
        const following = sentence.slice(match.index + match[0].length);
        const rest = following.split(/[.;:)]/u)[0]!;
        const ended = following.search(/[,;:)]|\bthen\b/iu);
        // "Stir. Otherwise, it may burn" is about the sentence before.
        const before = marker === "otherwise" && match.index === 0 ? (sentences[s - 1] ?? "") : sentence.slice(0, match.index);
        const clause = rest.trim().split(/\s+/u).slice(0, PHRASE_WORDS).join(" ");
        const setOff = marker !== "otherwise" && SET_OFF.test(sentence.slice(0, match.index));
        found.push({
          marker,
          phrase: clause === "" ? marker : `${marker} ${clause}`,
          clause: (setOff ? rest.split(",")[0]! : rest).trim(),
          sentence,
          before,
          after: ended === -1 ? "" : following.slice(ended),
          earlier: sentences[s - 1] ?? "",
          later: [...sentences.slice(s + 1), ...prose.slice(t + 1)].join("\n"),
          setOff,
          brief,
        });
      }
    }
  }
  return found;
}

/** How alike two clauses are: the share of the shorter one's words the other also has. Pure. */
function overlap(a: string, b: string): number {
  const words = (text: string) =>
    new Set(
      text
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter((word) => word !== "")
    );
  const left = words(a);
  const right = words(b);
  if (left.size === 0 || right.size === 0) return 0;
  let shared = 0;
  for (const word of left) if (right.has(word)) shared += 1;
  return shared / Math.min(left.size, right.size);
}

/** Every pair of a `from` and a `to` that `fits`, best likeness first, claimed greedily: which `from`s, and which `to`s, found one. */
function claimed(from: readonly Condition[], to: readonly Condition[], fits: (from: Condition, to: Condition) => boolean) {
  // Scoring every pair before claiming any is what stops the first condition
  // taking a poor match that a later one would have fitted.
  const pairs = from.flatMap((a, i) => to.flatMap((b, j) => (fits(a, b) ? [{ i, j, score: overlap(a.phrase, b.phrase) }] : [])));
  pairs.sort((a, b) => b.score - a.score || a.i - b.i || a.j - b.j);
  const froms = new Set<Condition>();
  const tos = new Set<Condition>();
  for (const { i, j } of pairs) {
    if (froms.has(from[i]!) || tos.has(to[j]!)) continue;
    froms.add(from[i]!);
    tos.add(to[j]!);
  }
  return { froms, tos };
}

/** The markers that say when to start, any of which says what another does over the same clause: "once thickened" is "when it thickens". Never "if", which is whether and not when. */
const STARTS: ReadonlySet<string> = new Set(["once", "when", "as soon as"]);

/** Words an instruction may open with before the one that says what to do. */
const LEADING = new Set("abbreviated keep make sure remember continue careful carefully please".split(" "));

/** The words of an instruction, the first being what is done: "gently stir the custard" is stir and custard. */
function instructionWords(text: string): string[] {
  return contentWordsOf([text])
    .filter((word) => !LEADING.has(word.text) && !/ly$|[’'](?:t|re|ll|ve)$/u.test(word.text))
    .map((word) => word.key);
}

const keysOf = (text: string) => new Set(contentWordsOf([text]).map((word) => word.key));

/** The instruction a condition hangs on: "cover the pasta" of "once the water boils, cover the pasta" and of "cover the pasta once the water boils". */
const instructionOf = ({ setOff, before, after }: Condition) => (setOff && instructionWords(after).length > 0 ? after : before);

/**
 * Whether an "until" says a start: "toss until it thickens. Serve." for "once
 * thickened, serve". "Until" says when to stop, so it carries a start only when
 * what was to start is said after it, and is not what it stops: "cover the
 * pasta until the water boils" is not "cover the pasta once the water boils".
 * A start never carries an "until".
 */
function startsAfter(original: Condition, until: Condition): boolean {
  const [action] = instructionWords(instructionOf(original));
  if (action === undefined || until.marker !== "until" || !STARTS.has(original.marker)) return false;
  return !keysOf(until.before).has(action) && keysOf(`${until.after}\n${until.later}`).has(action);
}

/** Whether `text` has every content word of `clause`, which has some. */
function saysAll(text: string, clause: string): boolean {
  const has = new Set(contentWordsOf([text]).map((word) => word.key));
  const wanted = contentWordsOf([clause]);
  return wanted.length > 0 && wanted.every((word) => has.has(word.key));
}

/** Whether a rewritten condition carries an original one by its marker, as any wording of it does. */
const marks = (original: Condition, rewritten: Condition) => answers(original.marker, rewritten.marker);

/** Whether a rewritten condition says an original one: the same marker, another word for the same start, or an until that ends at it (`startsAfter`), over every content word of the clause. */
function says(original: Condition, rewritten: Condition): boolean {
  const start = STARTS.has(original.marker) && STARTS.has(rewritten.marker);
  return (marks(original, rewritten) || start || startsAfter(original, rewritten)) && saysAll(rewritten.clause, original.clause);
}

/** What a condition is about: the things its instruction is done to, cut before where and how ("fry the eggplant | in a wok"). Its sentence's, else the sentence before's. */
function subjectOf(condition: Condition): Set<string> {
  const things = (text: string) => instructionWords(text.replace(/(?<=\p{L}\s+)(?:in|on|over|with|into|to|at|for)\b.*/iu, "")).slice(1);
  const own = things(condition.before.trim() === "" ? condition.after : condition.before);
  return new Set(own.length > 0 ? own : things(condition.earlier));
}

/**
 * Whether the author's full method says a condition of the summary: the same
 * clause at any moment, since both are the author's own, about the same thing.
 * "Fry the onion until soft" does not say the summary's "fry eggplant until soft".
 */
function saidInFull(brief: Condition, full: Condition): boolean {
  const moment = (marker: string) => STARTS.has(marker) || marker === "until" || marker === "or until";
  if (brief.marker !== full.marker && !(moment(brief.marker) && moment(full.marker))) return false;
  const subject = subjectOf(brief);
  const about = keysOf([full.before, full.setOff ? full.after : "", subjectOf(full).size === 0 ? full.earlier : ""].join(" "));
  return saysAll(full.clause, brief.clause) && (subject.size === 0 || [...subject].some((word) => about.has(word)));
}

/** "If you're using the paste" and "if using the paste", with what is used. */
const USING = /^(?:you(?:[’']re| are|[’']ll| will)?\s+)?(?:use|using)\s+(.+)$/iu;

/** "With the paste, add the salt": what is used, opening its sentence and set off, and what is done then. */
const GIVEN = /^[\s\-*]*(?:with|for)\s+([^,;:]+),\s*(.+)$/iu;

/** Whether an instruction says not to. */
export const NEGATED = /\b(?:not|never|no|avoid|without)\b|n[’']t\b/iu;

/** Whether `said` gives the author's instruction: what is done, more than half of its words, and to do it or not to as the author has it. */
function sameInstruction(original: string, said: string): boolean {
  const wanted = instructionWords(original);
  const has = keysOf(said);
  return (
    wanted.length > 0 &&
    has.has(wanted[0]!) &&
    wanted.filter((word) => has.has(word)).length * 2 > wanted.length &&
    NEGATED.test(original) === NEGATED.test(said)
  );
}

/**
 * Whether a sentence of the rewrite says a condition with a joining word that
 * is no marker, over the same instruction (`sameInstruction`).
 *
 * "Otherwise, it may burn" may be "or it may burn" or "as it may burn", with
 * every content word of the clause after that word and the instruction before it. "If you're using the
 * paste, …" may be "With the paste, …" or "For the paste, …" where that still
 * reads as a condition: it opens the sentence, a comma ends it, and it names
 * what is used and nothing else. "Fill a bowl with the beans" is an instruction.
 */
function saidPlainly(condition: Condition, said: readonly string[]): boolean {
  const { marker, clause } = condition;
  const sentences = said.flatMap(sentencesOf);
  if (marker === "otherwise")
    return sentences.some((sentence) =>
      [...sentence.matchAll(/\b(?:or|as|because)\b(?! until\b)/giu)].some(
        (join) => saysAll(sentence.slice(join.index), clause) && sameInstruction(condition.before, sentence.slice(0, join.index))
      )
    );
  const used = marker === "if" ? USING.exec(clause)?.[1] : undefined;
  if (used === undefined) return false;
  return sentences.some((sentence) => {
    const [, given, then] = GIVEN.exec(sentence) ?? [];
    return given !== undefined && saysAll(given, used) && saysAll(used, given) && sameInstruction(instructionOf(condition), then!);
  });
}

/**
 * The conditions the rewrite does not carry, as the author's own phrases —
 * because a bare "if" tells the household nothing.
 *
 * Each original condition is paired with the unclaimed rewritten one that
 * carries the same marker and reads most like it, and what is left over is
 * what went missing. Pairing by likeness rather than in order is what makes the
 * report name the right clause: a recipe with two "if"s that keeps the second
 * and drops the first would otherwise be reported as having dropped the second.
 * A rewrite that keeps the condition and rewords it passes either way — the
 * marker is the logic and the clause is the voice.
 *
 * One left over may still be there under another marker for the same moment,
 * itself unclaimed (`says`), or with a joining word that is no marker, in
 * `said`, the rewrite's prose (`saidPlainly`). A `brief` one, from the author's
 * summary of the method, is kept where the full method says it of the same
 * thing (`saidInFull`) and that was kept: the author said it twice, and the form
 * says it once. Where the
 * summary alone says it, it claims the words that are its own first, so that
 * they cannot stand for a cue the method lost. Pure.
 */
export function missingConditions(original: readonly Condition[], restyled: readonly Condition[], said: readonly string[] = []): string[] {
  const carried = new Set<Condition>();
  let free = [...restyled];
  const claim = (from: readonly Condition[], fits: (from: Condition, to: Condition) => boolean) => {
    const { froms, tos } = claimed(
      from.filter((condition) => !carried.has(condition)),
      free,
      fits
    );
    for (const condition of froms) carried.add(condition);
    free = free.filter((condition) => !tos.has(condition));
  };
  const full = original.filter((condition) => !condition.brief);
  const brief = original.filter((condition) => condition.brief);
  if (brief.length > 0) for (const conditions of [full, brief]) claim(conditions, (from, to) => marks(from, to) && says(from, to));
  for (const conditions of [full, brief]) {
    claim(conditions, marks);
    claim(conditions, says);
  }
  const kept = (condition: Condition) => carried.has(condition) || saidPlainly(condition, said);
  return original.flatMap((condition) => {
    const twice = condition.brief && full.some((other) => saidInFull(condition, other) && kept(other));
    return kept(condition) || twice ? [] : [condition.phrase];
  });
}

/** "Do not boil the custard", with what not to do. */
const PROHIBITS = /^[\s\-*]*((?:please\s+)?(?:do not|don[’']t|never)\s+([^,;:(–—]+))/iu;

/**
 * The author's "do not"s the rewrite turned into a "do", as the author wrote
 * them: "do not boil the custard" is lost to "boil the custard". Only a plain
 * reversal, the same thing done to all the same things and nowhere forbidden,
 * and only where the author never says to do it as well: a "do not" merely left
 * out is not found. Pure.
 */
export function reversedInstructions(original: readonly string[], restyled: readonly string[]): string[] {
  const before = original.flatMap(sentencesOf);
  const after = restyled.flatMap(sentencesOf);
  return before.flatMap((sentence) => {
    const [, phrase, forbidden] = PROHIBITS.exec(sentence) ?? [];
    const words = instructionWords(forbidden ?? "");
    if (phrase === undefined || words.length < 2) return [];
    const tells = (said: string) => !NEGATED.test(said) && instructionWords(said)[0] === words[0] && words.every((word) => keysOf(said).has(word));
    const forbids = (said: string) => NEGATED.test(said) && keysOf(said).has(words[0]!);
    return after.some(tells) && !after.some(forbids) && !before.some(tells)
      ? [
          phrase
            .trim()
            .replace(/[.!]+$/u, "")
            .toLowerCase(),
        ]
      : [];
  });
}

/** The words an author opens a sentence with to say its work overlaps what came before. */
const MEANWHILE = /^(?:also|meanwhile|in the meantime|at the same time)\b/iu;

/** A wait the author gives a length: "set aside for 30 minutes", "chill overnight". */
const TIMED = /\d\s*(?:minutes?|mins?|hours?|hrs?|h)\b|\bovernight\b/iu;

/**
 * Whether a "while" the rewrite wrote names overlapping work the author
 * ordered so: "While the beef marinates, combine the soy sauce…" for "…the
 * beef… set aside for 30 minutes. Also, combine the soy sauce…". The author's
 * sentence for the work opens with a word for meanwhile, and what comes before
 * it, in its step or the step before, has a timed wait and something the
 * clause names. Work the author only wrote after a wait is done after it.
 */
function ordersOverlap({ marker, clause, sentence }: Condition, steps: readonly string[]): boolean {
  if (marker !== "while") return false;
  const work = contentWordsOf([sentence.slice(sentence.indexOf(clause) + clause.length)]).map((word) => word.key);
  const waiting = contentWordsOf([clause]).map((word) => word.key);
  return steps.some((step, i) => {
    const sentences = sentencesOf(step);
    return sentences.some((candidate, s) => {
      if (!MEANWHILE.test(candidate)) return false;
      const does = new Set(contentWordsOf([candidate]).map((word) => word.key));
      if (work.length === 0 || work.filter((word) => does.has(word)).length * 2 < work.length) return false;
      const before = [steps[i - 1] ?? "", ...sentences.slice(0, s)].join(" ");
      const named = new Set(contentWordsOf([before]).map((word) => word.key));
      return TIMED.test(before) && waiting.some((word) => named.has(word));
    });
  });
}

/**
 * The conditions the rewrite states that the author never did: a cue invented
 * rather than carried, as the rewrite's own phrase. Each rewritten condition
 * is paired with an original one it answers (`answers`, the same pairing
 * `missingConditions` makes, from the other side); one left over is invented
 * only if its clause uses a word the recipe never does — `known` is every
 * content word of the author's recipe, all parts and ingredient lines, as
 * `contentWordsOf` folds them. So "(they will sweeten)" rewritten as "until
 * they sweeten" passes, because the author said "sweeten", and so does a cue
 * the rewrite copied from another part; "until fragrant" in a recipe that
 * never says "fragrant" does not. A "while" for work the author ordered
 * alongside a wait is not invented either (`ordersOverlap`, read from the
 * author's `steps` in order). Pure.
 */
export function addedConditions(
  original: readonly Condition[],
  restyled: readonly Condition[],
  known: ReadonlySet<string>,
  steps: readonly string[] = []
): string[] {
  const { froms } = claimed(restyled, original, (rewritten, condition) => answers(condition.marker, rewritten.marker));
  return restyled.flatMap((condition) => {
    if (froms.has(condition) || ordersOverlap(condition, steps)) return [];
    const clause = condition.phrase.slice(condition.marker.length);
    return contentWordsOf([clause]).some((word) => !known.has(word.key)) ? [condition.phrase] : [];
  });
}

/**
 * The words a rewrite is free to drop: grammar, and the pronouns and fillers a
 * house style exists to remove. Everything outside this list is the author
 * saying something, so its going is worth reporting even when it was right.
 */
const FREE_WORDS = new Set(
  `a an and the of to in on at by for with from as is are be been was were will would can could may might must shall should do does did done has have had
   it its they them their this that these those there here you your yours we our us i my me he she him her his hers
   then now next also so but or if when while until once unless otherwise than too very just about into onto over under up down out off
   some any all each every both more most other another such no nor not only own same s t don t s ll ve re d m
   let get got go goes going want need`
    .split(/\s+/u)
    .filter((word) => word !== "")
);

/** Endings that are part of the word rather than a plural: "this", "gas", "delicious". */
const NOT_PLURAL = /(?:is|us|as|os|ss)$/u;

/** The shortest a stem may be before an ending is worth stripping; below it, "used" folds to "us". */
const STEM = 4;

/**
 * A word as the check compares it: lower case, no possessive, and the endings
 * a rewrite changes without changing the word folded away, so "seasoning"
 * answers "season" and "juices" answers "juice". Crude on purpose — this feeds
 * a report, not a gate, and a stemmer that merges too much hides a real cut.
 * Pure.
 */
function fold(word: string): string {
  let stem = word.toLowerCase().replace(/[’']s$/u, "");
  // The endings compose rather than race: "juices" loses its plural and then
  // its silent e, so it answers the "juic" that "juice" folds to.
  if (stem.length > STEM && stem.endsWith("ies")) stem = `${stem.slice(0, -3)}y`;
  else if (stem.length > STEM && /(?:ses|hes|xes|zes)$/u.test(stem)) stem = stem.slice(0, -2);
  else if (stem.length > STEM && stem.endsWith("s") && !NOT_PLURAL.test(stem)) stem = stem.slice(0, -1);
  if (stem.length > STEM + 3 && stem.endsWith("ing")) stem = stem.slice(0, -3);
  else if (stem.length > STEM + 2 && stem.endsWith("ed")) stem = stem.slice(0, -2);
  // "stirring" and "chopped" double the last letter; "grilled" and "tossed" never lost one.
  if (stem.length < word.length) stem = stem.replace(/([bdgkmnprt])\1$/u, "$1");
  // A silent e goes last so the stem of "marbled" answers "marble", which
  // stripping "ed" alone leaves as "marbl".
  if (stem.length > STEM && stem.endsWith("e")) stem = stem.slice(0, -1);
  return stem;
}

/** A word as the check holds it: `text` is what the author wrote, `key` is what it is compared on. */
export type Word = { text: string; key: string };

/**
 * The words that carry meaning, each stem once, in reading order. The stem is
 * for comparing and the spelling is for showing, because a report the
 * household reads should say "including", not the "includ" the stemmer made of
 * it. Numbers are `facts.ts`'s job and are skipped. Pure.
 */
export function contentWordsOf(prose: readonly string[]): Word[] {
  const found: Word[] = [];
  const seen = new Set<string>();
  for (const text of prose) {
    for (const raw of text.split(/[^\p{L}\p{N}’']+/u)) {
      if (raw === "" || /\d/u.test(raw)) continue;
      const key = fold(raw);
      // Both forms are tested against the free list: folding runs first, so
      // "this" would otherwise arrive as a stem the list does not hold.
      if (key.length < 2 || FREE_WORDS.has(raw.toLowerCase()) || FREE_WORDS.has(key) || seen.has(key)) continue;
      seen.add(key);
      found.push({ text: raw.toLowerCase(), key });
    }
  }
  return found;
}

/**
 * The author's words the rewrite no longer uses, as the author spelled them.
 * Reported, never failed: a house style rewords by design, so "sprinkle"
 * becoming "season" is the pass working, and only the household can say
 * whether "pooled" going with it was. Pure.
 */
export function droppedWords(original: readonly Word[], restyled: readonly Word[]): string[] {
  const has = new Set(restyled.map((word) => word.key));
  return original.filter((word) => !has.has(word.key)).map((word) => word.text);
}
