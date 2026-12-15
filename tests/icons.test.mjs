import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as icons from "@kura-icons/react";
import catalog from "@kura-icons/svg/catalog.json" with { type: "json" };

const render = (icon, props) => renderToStaticMarkup(createElement(icon, props));
const asset = id => readFileSync(new URL(import.meta.resolve("@kura-icons/svg/" + id + ".svg")), "utf8").trim();
const nameOf = slug => slug.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join("");
const widths = { thin: 0.9, light: 1.25, regular: 1.6, bold: 2.2, fill: null, duotone: 1.6 };

for (const slug of Object.keys(catalog)) {
  test(slug + " matches its fixed imports and SVG in every weight", async () => {
    const name = nameOf(slug);
    const Icon = icons[name];
    assert.equal((await import("@kura-icons/react/" + slug))[name], Icon);
    assert.equal(asset(slug), asset(slug + "-regular"));
    assert.equal(render(Icon), render(Icon, { weight: "regular" }));
    const shapes = new Set();
    for (const [weight, width] of Object.entries(widths)) {
      const id = slug + "-" + (weight === "fill" ? "filled" : weight);
      const fixed = icons[nameOf(id)];
      assert.equal((await import("@kura-icons/react/" + id))[nameOf(id)], fixed);
      const html = render(Icon, { weight });
      assert.equal(html, render(fixed));
      assert.match(html, /focusable="false" aria-hidden="true"/);
      const svg = html.replace(' focusable="false" aria-hidden="true"', "").replaceAll("></path>", "/>");
      assert.equal(svg, asset(id));
      if (width === null) {
        assert.doesNotMatch(html, /stroke=/);
        assert.match(html, /fill="currentColor"/);
      } else {
        assert.ok(html.includes('stroke-width="' + width + '"'));
      }
      assert.equal(html.match(/<path /g).length, weight === "duotone" ? 2 : 1);
      if (weight === "duotone") assert.match(html, /opacity="0.22"/);
      shapes.add(html);
    }
    assert.equal(shapes.size, 6);
  });
}

test("custom strokes, tint and opacity are applied to the intended layers", () => {
  const props = { secondaryColor: "#2345ab", secondaryOpacity: 0, strokeWidth: 1.45 };
  for (const [Icon, paint] of [[icons.Bookmark, "fill"], [icons.Check, "stroke"]]) {
    const html = render(Icon, { ...props, weight: "duotone" });
    assert.ok(html.includes(paint + '="#2345ab"'));
    assert.match(html, /opacity="0"/);
    assert.match(html, /stroke-width="1.45"/);
    assert.doesNotMatch(html, /secondaryColor|secondaryOpacity| weight=/);
  }
  assert.match(render(icons.Board, { ...props, weight: "thin" }), /stroke-width="1.45"/);
  assert.equal(render(icons.Heart, { ...props, weight: "fill" }), render(icons.HeartFilled));
  assert.doesNotMatch(render(icons.Bookmark, props), /#2345ab/);
});

test("a named SVG is accessible and passes normal SVG props through", () => {
  const svg = render(icons.Search, { "aria-label": "Search", size: 16, className: "small", strokeWidth: 2 });
  assert.match(svg, /role="img"/);
  assert.doesNotMatch(svg, /aria-hidden/);
  assert.match(svg, /width="16" height="16"/);
  assert.match(svg, /class="small"/);
  assert.match(svg, /stroke-width="2"/);
  assert.match(render(icons.Play, { "aria-labelledby": "name" }), /role="img"/);
});
