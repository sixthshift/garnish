// See docs/design/import.md for what a model may change and what must survive a failed sort.
import type { z } from "zod";
import type { FoodCandidate } from "../ingredient";
import { checkAgainstAnchor } from "./check";
import { DESCRIBE_TIMEOUT_MS, type Description, describeFits, describeJsonSchema, describePrompt, parseDescription } from "./describe";
import { ImportError } from "./errors";
import { extractRecipe } from "./extract";
import { houseLines } from "./houseLines";
import { aiPrompt, anchorJson, MAX_AI_TEXT, parseAiAnswer, SCRAPED_JSON_SCHEMA } from "./model";
import { looksLikeHtml, readableText } from "./page/text";
import type { ImportedRecipe } from "./result";
import { type AnchorSchema, normaliseScraped } from "./scraped/schema";
import type { ScrapedRecipe } from "./scraped/types";
import { parseSettlement, SETTLE_JSON_SCHEMA, SETTLE_TIMEOUT_MS, type SettledLine, settleFits, settlePrompt } from "./settle";
import type { ImportFile } from "./sources/file";
import { type FileRecipe, readExport } from "./sources/fileRecipe";

/** How much of a page is worth reading. Structured data is near the top; a page this big is not a recipe. */
export const MAX_PAGE_BYTES = 5_000_000;

/** How long a model read is given before it is abandoned. A recipe answers in seconds; a minute is the outer bound. */
export const READ_TIMEOUT_MS = 60_000;

/** What a page fetch hands back: the status, the address after redirects, and the body. */
export type PageResponse = { status: number; url: string; bytes: Uint8Array };

/**
 * What the importer needs from the world, and all it may touch.
 *
 * `fetchPage` GETs an address and answers with the status and body; it throws
 * when the host cannot be reached at all. How it gets past a bot wall is its
 * own business (`src/server/import/fetch.ts`). `renderPage`, when there is
 * one, is the way round what a fetch cannot do (`src/server/import/render.ts`).
 *
 * `model` puts one prompt to a model, asking for an answer in the given JSON
 * Schema, and answers with the message content. The importer says what to
 * ask; the port says nothing about recipes. A provider failure is an
 * `ImportError` of the matching kind: no key is `unavailable`, an abort is
 * `timeout`, anything else is `failed`.
 */
export type Ports = {
  fetchPage: (url: URL) => Promise<PageResponse>;
  /**
   * Opens the address in a real browser and answers with the page as drawn,
   * for a page `fetchPage` could not get or found no recipe in. Absent when the server has no browser; the import then stops
   * where the fetch did. Throws as `fetchPage` does.
   */
  renderPage?: (url: URL) => Promise<PageResponse>;
  model: (request: ModelRequest) => Promise<string>;
};

/** One question for the model: the prompt, the shape the answer must take, and how long to wait. */
export type ModelRequest = { prompt: string; schema: object; schemaName: string; timeoutMs: number };

/** An anchor as a caller may hold it: the rules' result, or the same shape freshly validated at a boundary. Normalised inside. */
export type AnchorInput = z.output<typeof AnchorSchema>;

/** What a caller has. The importer chooses what to do with it. */
export type Source =
  | { kind: "url"; url: string }
  | {
      kind: "text";
      text: string;
      /** The address the text came from, when it came from one; becomes the recipe's `sourceUrl`. */
      sourceUrl?: string;
      /** The rules' own reading of the same page, when there was one: the lines the model may only sort, never change. */
      anchor?: AnchorInput | null;
    }
  | {
      kind: "page";
      /** The page's markup as the reader's own browser holds it: what the Save to Garnish bookmark sends. */
      html: string;
      /** The address the browser had it at. */
      url: string;
    }
  | { kind: "file"; file: ImportFile };

/** The pasted text as an http(s) URL, or null for anything else. Pure. */
export function parsePageUrl(raw: string): URL | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  return url.protocol === "http:" || url.protocol === "https:" ? url : null;
}

export class Importer {
  constructor(private readonly ports: Ports) {}

  /** A recipe out of a web page: the rules' result, with the page's text for a later read. */
  import(source: { kind: "url"; url: string }): Promise<ImportedRecipe>;
  /** A recipe out of text: a page's source read by the rules, else the model's read, anchored when the rules already read the page. */
  import(source: { kind: "text"; text: string; sourceUrl?: string; anchor?: AnchorInput | null }): Promise<ImportedRecipe>;
  /** A recipe out of a page the reader's browser already has: the rules' result, exactly as a fetch of it would give. */
  import(source: { kind: "page"; html: string; url: string }): Promise<ImportedRecipe>;
  /** The recipes in another app's export file. Many, because a backup holds a collection; the review picks one. */
  import(source: { kind: "file"; file: ImportFile }): Promise<FileRecipe[]>;
  async import(source: Source): Promise<ImportedRecipe | FileRecipe[]> {
    switch (source.kind) {
      case "url":
        return inHouseTerms(await this.fromUrl(source.url));
      case "text":
        return inHouseTerms(
          await this.read(source.text, { sourceUrl: source.sourceUrl ?? "", anchor: source.anchor == null ? null : normaliseScraped(source.anchor) })
        );
      case "page":
        return inHouseTerms(this.fromPage(source.html, source.url));
      case "file":
        return readExport(source.file);
    }
  }

  /**
   * What the recipe is, as the model reads it whole:
   * its facets from the fixed lists, and those of the household's tags
   * (`knownTags`, by name) that fit. Throws `ImportError` when there is no
   * model or its answer is not one; the caller then leaves every layer empty
   * for the household to set, and says so.
   */
  async describe(recipe: ScrapedRecipe, knownTags: readonly string[]): Promise<Description> {
    if (!describeFits(recipe, knownTags)) throw new ImportError("failed", "That recipe is too long to ask about in one go.");
    const content = await this.ask({
      prompt: describePrompt(recipe, knownTags),
      schema: describeJsonSchema(),
      schemaName: "description",
      timeoutMs: DESCRIBE_TIMEOUT_MS,
    });
    return parseDescription(content, knownTags, recipe);
  }

  /**
   * Which food each of `lines` is, as the model says: one of `foods`, the
   * household's, or a new food the line itself names. Only the lines the rules
   * tied to no food are sent (`linesToSettle`), and none sent asks nothing. A
   * line the answer leaves out, or answers with a food the household lacks,
   * is not in the result. Throws `ImportError` when there is no model, the
   * lines do not fit one request, or its answer is not one; the caller then
   * leaves every row as the rules read it, and says so.
   */
  async settle<F extends FoodCandidate>(lines: readonly { line: number; text: string }[], foods: readonly F[]): Promise<SettledLine<F>[]> {
    if (lines.length === 0) return [];
    if (!settleFits(lines, foods)) throw new ImportError("failed", "Those lines are too long to ask about in one go.");
    const content = await this.ask({ prompt: settlePrompt(lines, foods), schema: SETTLE_JSON_SCHEMA, schemaName: "foods", timeoutMs: SETTLE_TIMEOUT_MS });
    return parseSettlement(content, lines, foods);
  }

  /**
   * GET the page and read a recipe out of it; when that does not end in a
   * recipe, open it in a browser and read that. A
   * fetch that ends in a schema recipe is the answer. A 404 or 410, an
   * address that is not http(s) and a page too large stop at once: a browser
   * would only draw the same page, and a drawn 404 reads as a recipe called
   * "Page not found". Anything else — the host unreachable, a refusal, a
   * page with no recipe or only a stub — goes to `renderPage` when there is
   * one. Whichever way the markup came, it is read by the same rules and
   * goes on to the same review; `via` says which.
   */
  private async fromUrl(raw: string): Promise<ImportedRecipe> {
    const url = parsePageUrl(raw);
    if (!url) throw new ImportError("failed", "Enter an http or https address");

    const fetched = await this.fetchOnce(url);
    if (fetched.found?.from === "schema") return { ...fetched.found, via: "fetch" };
    const render = this.ports.renderPage;
    if (fetched.final || render === undefined) {
      if (fetched.found) return { ...fetched.found, via: "fetch" };
      throw fetched.error!;
    }

    let rendered: ImportedRecipe | null = null;
    try {
      const page = await render(url);
      if (page.bytes.length <= MAX_PAGE_BYTES) rendered = extractRecipe(new TextDecoder().decode(page.bytes), page.url || url.href);
    } catch {
      rendered = null;
    }
    if (rendered?.from === "schema") return { ...rendered, via: "render" };
    // The fetch reached a page: its stub, or its having none, is the page's own.
    if (fetched.found) return { ...fetched.found, via: "fetch" };
    if (fetched.reached) {
      if (rendered) return { ...rendered, via: "render" };
      throw fetched.error!;
    }
    // The fetch was refused and the browser drew no recipe: a wall's own page.
    throw new ImportError("blocked", `Couldn't get this recipe from ${url.hostname}.`);
  }

  /**
   * One plain fetch, read by the rules: the recipe it found, or the error to
   * show if nothing better comes. `final` is a failure a browser cannot
   * change; `reached` says the host answered 2xx with a page of its own.
   */
  private async fetchOnce(url: URL): Promise<{ found: ImportedRecipe | null; error: ImportError | null; final: boolean; reached: boolean }> {
    const failed = (message: string, final = false, kind: "failed" | "blocked" = "failed") => ({
      found: null,
      error: new ImportError(kind, message),
      final,
      reached: false,
    });
    let page: PageResponse;
    try {
      page = await this.ports.fetchPage(url);
    } catch {
      return failed(`Could not reach ${url.hostname}`);
    }
    if (page.status === 404 || page.status === 410) return failed(`${url.hostname} returned ${page.status}`, true);
    if (page.status === 403) return failed(`${url.hostname} is blocking automated requests.`, false, "blocked");
    if (page.status < 200 || page.status >= 300) return failed(`${url.hostname} returned ${page.status}`);
    if (page.bytes.length > MAX_PAGE_BYTES) return failed("That page is too large to read", true);
    if (page.bytes.length === 0) return { ...failed(`${url.hostname} returned an empty page`), reached: true };
    try {
      return { found: this.readPage(new TextDecoder().decode(page.bytes), page.url || url.href), error: null, final: false, reached: true };
    } catch (cause) {
      if (!(cause instanceof ImportError)) throw cause;
      return { found: null, error: cause, final: false, reached: true };
    }
  }

  /**
   * A page the reader's browser fetched instead of this server: the way past
   * a bot wall that no set of headers gets through. From here on it is the
   * fetched page's road exactly, so the review shows the rules' result at
   * once and the model reads it after, as it does for an address.
   */
  private fromPage(html: string, raw: string): ImportedRecipe {
    const url = parsePageUrl(raw);
    if (!url) throw new ImportError("failed", "The page's address is not an http or https one");
    if (html.trim() === "") throw new ImportError("failed", "The page sent nothing to read");
    if (new TextEncoder().encode(html).length > MAX_PAGE_BYTES) throw new ImportError("failed", "That page is too large to read");
    return this.readPage(html, url.href);
  }

  /** The rules over a page's markup, however it arrived. */
  private readPage(html: string, url: string): ImportedRecipe {
    const found = extractRecipe(html, url);
    if (found === null) throw new ImportError("failed", "No recipe data on that page. You can still start a blank recipe and type it in.");
    return found;
  }

  /**
   * Text in, a recipe out. Prose goes straight to the model. A paste that is a
   * page's source takes the rules alone, through the very same `extractRecipe`
   * a fetched page goes through, so someone who got past a bot wall by copying
   * view-source lands on exactly the result the fetch would have given; the
   * caller then sorts it as it sorts a page (`readWhole`). Markup the rules
   * could make nothing of still gets the model's fair go, over its readable
   * text. An `anchor` means the caller already ran the rules over this page and
   * is handing back its text for the sort.
   */
  private async read(text: string, options: { sourceUrl: string; anchor: ScrapedRecipe | null }): Promise<ImportedRecipe> {
    const { sourceUrl, anchor } = options;
    const body = text.trim();
    if (body === "") throw new ImportError("failed", "Paste the recipe first.");

    if (anchor === null && looksLikeHtml(body)) {
      const found = extractRecipe(body, sourceUrl);
      if (found !== null) return found;
      // That text is the page as read, so Check can show it beside what the model made of it.
      const readable = readableText(body);
      return await this.modelRead(readable, { sourceUrl, anchor: null, pageText: readable });
    }

    return await this.modelRead(body, { sourceUrl, anchor, pageText: "" });
  }

  /** One question put to the model port: its answer's content, or an `ImportError` (a failure the port did not name is `failed`). */
  private async ask(request: ModelRequest): Promise<string> {
    try {
      return await this.ports.model(request);
    } catch (cause) {
      if (cause instanceof ImportError) throw cause;
      throw new ImportError("failed", `The model could not be reached: ${cause instanceof Error ? cause.message : String(cause)}`);
    }
  }

  /**
   * One prompt, one answer, and — when the read was anchored — the check over
   * it. The same whether the text came from a paste, a page's readable text,
   * or the review handing back the text it already had.
   */
  private async modelRead(text: string, options: { sourceUrl: string; anchor: ScrapedRecipe | null; pageText: string }): Promise<ImportedRecipe> {
    const { sourceUrl, anchor, pageText } = options;
    // The cap is on what the request carries, not on the paste alone: an
    // anchored read sends the page's text and the page's JSON-LD together, and
    // it is the pair of them the model has to fit in.
    if (text.length + (anchor === null ? 0 : anchorJson(anchor).length) > MAX_AI_TEXT) {
      throw new ImportError("failed", "That is too much text to read in one go. Paste one recipe at a time.");
    }

    const content = await this.ask({ prompt: aiPrompt({ text, anchor }), schema: SCRAPED_JSON_SCHEMA, schemaName: "recipe", timeoutMs: READ_TIMEOUT_MS });
    const answer = parseAiAnswer(content);
    if (anchor === null) return { from: "ai", url: sourceUrl, recipe: answer, pageText };

    // The anchored read is the model sorting known lines into parts, so
    // the only question left is whether it did anything else. It did: the
    // structure goes and the page's own content stays, as `from: "schema"`, with
    // the answer kept under `rejected` so the review can still offer it.
    const check = checkAgainstAnchor(answer, anchor);
    if (check.ok) return { from: "ai", url: sourceUrl, recipe: answer, pageText, check };
    return { from: "schema", url: sourceUrl, recipe: anchor, pageText, check, rejected: answer };
  }
}

/**
 * The result with its lines in the household's terms:
 * imperial amounts without a metric twin converted and "1 egg + 1 yolk" split,
 * in the recipe and in a rejected answer alike, so Check shows what will be
 * saved. After the anchored read's check, which compares the model's answer to
 * the page and not to this.
 */
function inHouseTerms(result: ImportedRecipe): ImportedRecipe {
  return { ...result, recipe: houseLines(result.recipe), ...(result.rejected ? { rejected: houseLines(result.rejected) } : {}) };
}
