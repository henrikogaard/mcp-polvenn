import * as cheerio from "cheerio";
import { describe, expect, it } from "vitest";

const sampleCatalogHtml = `
  <section id="catalog">
    <header class="catalog-header">Latest Releases</header>
    <ul class="release-list">
      <li class="beer-card featured" data-x="foo-alpha" data-country="NO">
        <h2 class="beer-title">Salikatt Skyhook</h2>
        <span class="badge in-stock">Available</span>
        <p class="notes">Citrus &amp; tropical hops</p>
      </li>
      <li class="beer-card" data-x="foo-beta" data-country="NO">
        <h2 class="beer-title">Amundsen Darkening Imp</h2>
        <span class="badge sold-out">Sold out</span>
        <p class="notes">Imperial pastry stout</p>
      </li>
      <li class="beer-card archived" data-x="bar-gamma" data-country="SE">
        <h2 class="beer-title">Omnipollo Noa</h2>
        <p class="notes">Pecan mud cake stout</p>
      </li>
    </ul>
  </section>
`;

describe("cheerio CSS selector compatibility (css-what override guard)", () => {
  it("evaluates class, id, attribute, combinator, and pseudo selectors", () => {
    const $ = cheerio.load(sampleCatalogHtml);

    // ID, class, and direct-child combinator (>)
    expect($("#catalog > header.catalog-header").text()).toBe("Latest Releases");
    expect($("#catalog > ul.release-list > li.beer-card")).toHaveLength(3);
    expect($(".beer-card.featured .beer-title").text()).toBe("Salikatt Skyhook");

    // Prefix attribute selector ([data-x^="foo"])
    const fooIds = $('[data-x^="foo"]')
      .map((_, el) => $(el).attr("data-x"))
      .get();
    expect(fooIds).toEqual(["foo-alpha", "foo-beta"]);

    // Adjacent sibling combinator (+)
    expect($(".catalog-header + ul.release-list")).toHaveLength(1);
    expect($(".beer-title + .badge.in-stock").text()).toBe("Available");
    expect($("li.featured + li.beer-card > .beer-title").text()).toBe("Amundsen Darkening Imp");

    // Pseudo selectors (:has(...), :not(...), :nth-child(2))
    const inStockTitles = $("li.beer-card:has(.badge.in-stock) > h2.beer-title")
      .map((_, el) => $(el).text())
      .get();
    expect(inStockTitles).toEqual(["Salikatt Skyhook"]);

    const activeCards = $("li.beer-card:not(.archived)")
      .map((_, el) => $(el).attr("data-x"))
      .get();
    expect(activeCards).toEqual(["foo-alpha", "foo-beta"]);

    expect($("ul.release-list > li.beer-card:nth-child(2) > .beer-title").text()).toBe(
      "Amundsen Darkening Imp",
    );
  });
});
