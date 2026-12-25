// The recipe list's filter bar (M12.3): tag chips (any/all switch), the definition
// picker (SearchInput with picker()), and the favourites toggle. Static render only
// (no jsdom in this project's vitest config), so these check markup and
// selected state, not click behaviour — the pure helpers behind the
// callbacks are covered in test/domain/recipeFilters.test.ts.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { FilterBar } from "../../../../../src/domain/recipes/components/library/FilterBar";
import { noFacets } from "../../../../../src/domain/recipes/recipe";

const weeknight = { id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", name: "Weeknight", slug: "weeknight", recipes: 6 };
const pasta = { id: "d2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d2", name: "Pasta", slug: "pasta", recipes: 2 };
const flour = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  name: "flour",
  pluralName: null,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
};
const butter = {
  id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  name: "butter",
  pluralName: null,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
};

function noop() {}

describe("FilterBar", () => {
  test("no tags: the tag chip group and its switch stay hidden, favourites and ingredient picker still render", () => {
    const html = renderToString(
      <FilterBar
        allTags={[]}
        allDefinitions={[flour]}
        tags={[]}
        match="any"
        definitions={[]}
        favourite={false}
        facets={noFacets()}
        facetCounts={[]}
        onFacetsChange={noop}
        onTagsChange={noop}
        onMatchChange={noop}
        onDefinitionsChange={noop}
        onFavouriteChange={noop}
      />
    );
    expect(html).not.toContain('aria-label="Filter by tag"');
    expect(html).toContain("Favourites only");
    expect(html).toContain('aria-label="Filter by ingredient"');
  });

  test("renders a chip per tag, unselected by default", () => {
    const html = renderToString(
      <FilterBar
        allTags={[weeknight, pasta]}
        allDefinitions={[]}
        tags={[]}
        match="any"
        definitions={[]}
        favourite={false}
        facets={noFacets()}
        facetCounts={[]}
        onFacetsChange={noop}
        onTagsChange={noop}
        onMatchChange={noop}
        onDefinitionsChange={noop}
        onFavouriteChange={noop}
      />
    );
    expect(html).toMatch(/data-state="off"[^>]*>Weeknight/);
    expect(html).toMatch(/data-state="off"[^>]*>Pasta/);
    expect(html).toContain("Match all");
  });

  test("selected tags render pressed, and match=all checks the switch", () => {
    const html = renderToString(
      <FilterBar
        allTags={[weeknight, pasta]}
        allDefinitions={[]}
        tags={["weeknight", "pasta"]}
        match="all"
        definitions={[]}
        favourite={false}
        facets={noFacets()}
        facetCounts={[]}
        onFacetsChange={noop}
        onTagsChange={noop}
        onMatchChange={noop}
        onDefinitionsChange={noop}
        onFavouriteChange={noop}
      />
    );
    expect(html).toMatch(/data-state="on"[^>]*>Weeknight/);
    expect(html).toMatch(/data-state="on"[^>]*>Pasta/);
    expect(html).toContain('data-state="checked"');
  });

  test("selected ingredients render as removable chips by name, not id", () => {
    const html = renderToString(
      <FilterBar
        allTags={[]}
        allDefinitions={[flour, butter]}
        tags={[]}
        match="any"
        definitions={[flour.id]}
        favourite={false}
        facets={noFacets()}
        facetCounts={[]}
        onFacetsChange={noop}
        onTagsChange={noop}
        onMatchChange={noop}
        onDefinitionsChange={noop}
        onFavouriteChange={noop}
      />
    );
    expect(html).toContain('aria-label="Remove flour"');
    expect(html).not.toContain(flour.id);
  });

  test("favourite=true checks the favourites switch", () => {
    const html = renderToString(
      <FilterBar
        allTags={[]}
        allDefinitions={[]}
        tags={[]}
        match="any"
        definitions={[]}
        favourite={true}
        facets={noFacets()}
        facetCounts={[]}
        onFacetsChange={noop}
        onTagsChange={noop}
        onMatchChange={noop}
        onDefinitionsChange={noop}
        onFavouriteChange={noop}
      />
    );
    expect(html).toMatch(/data-state="checked"[^>]*(?:\/>|>)/);
  });
});

describe("FilterBar's layers", () => {
  test("a row of toggles a layer some recipe has, with counts; none when nothing has been said", () => {
    const props = {
      allTags: [],
      allDefinitions: [],
      tags: [],
      match: "any" as const,
      definitions: [],
      favourite: false,
      onTagsChange: noop,
      onMatchChange: noop,
      onDefinitionsChange: noop,
      onFavouriteChange: noop,
      onFacetsChange: noop,
    };
    const html = renderToString(
      <FilterBar {...props} facets={{ ...noFacets(), diet: ["vegan"] }} facetCounts={[{ layer: "diet", value: "vegetarian", count: 5 }]} />
    );
    expect(html).toContain('aria-label="Filter by diet"');
    expect(html).toContain("Vegetarian");
    expect(html).toContain("Vegan");
    expect(html).not.toContain('aria-label="Filter by course"');
    expect(renderToString(<FilterBar {...props} facets={noFacets()} facetCounts={[]} />)).not.toContain("Filter by diet");
  });
});
