import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import manifest from "@kura-icons/svg/manifest.json" with { type: "json" };
import catalog from "@kura-icons/svg/catalog.json" with { type: "json" };

test("manifest v1 describes the artwork in the installed SVG package", () => {
  assert.equal(manifest.schemaVersion, 1);
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.equal(manifest.license, "MIT");
  assert.equal(manifest.family, "Soft");
  assert.deepEqual(manifest.viewBox, [0, 0, 20, 20]);
  assert.deepEqual(manifest.widths, { thin: 0.9, light: 1.25, regular: 1.6, bold: 2.2, fill: null, duotone: 1.6 });
  assert.equal(manifest.defaultOpacity, 0.22);
  assert.deepEqual(manifest.icons.map(icon => icon.slug), Object.keys(catalog));
  for (const { name, slug, category, tags, paths } of manifest.icons) {
    assert.equal(name, slug.split("-").map(part => part[0].toUpperCase() + part.slice(1)).join(""));
    assert.ok(category);
    assert.deepEqual(tags, catalog[slug]);
    for (const weight of Object.keys(manifest.widths)) {
      const suffix = weight === "fill" ? "filled" : weight;
      const url = import.meta.resolve(`@kura-icons/svg/${slug}-${suffix}.svg`);
      const svg = readFileSync(new URL(url), "utf8");
      const data = Array.from(svg.matchAll(/<path d="([^"]+)"/g), match => match[1]);
      if (weight === "duotone") {
        const { primary, secondary, stroke } = paths.duotone;
        assert.deepEqual(data, [secondary, primary]);
        assert.ok(svg.includes(stroke ? 'fill="none" stroke="currentColor" opacity=' : 'fill="currentColor" stroke="none" opacity='));
      } else {
        assert.deepEqual(data, [weight === "fill" ? paths.fill : paths.outline]);
      }
    }
  }
});
