import { copyFileSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

import { specimen } from "./specimen.mjs";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const read = (file) => readFileSync(file, "utf8");
const { version, license } = JSON.parse(read("package.json"));
assert.match(version, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/, "Expected a stable release version");
for (const pkg of ["react", "svg"]) {
  const metadata = JSON.parse(read(`packages/${pkg}/package.json`));
  assert.equal(metadata.version, version, "Keep both packages and the root on the same version");
  assert.equal(metadata.license, license);
}
const categories = JSON.parse(read("packages/svg/categories.json"));
const catalog = JSON.parse(read("packages/svg/catalog.json"));
const layers = JSON.parse(read("packages/svg/duotone.json"));
const directory = "packages/svg/icons";
const generated = "packages/react/generated";
const slugs = Object.keys(catalog);
const widths = { thin: 0.9, light: 1.25, regular: 1.6, bold: 2.2, fill: null, duotone: 1.6 };
const defaultOpacity = 0.22;
const weights = Object.keys(widths);
const pascal = slug => slug.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join("");

assert.deepEqual(Object.keys(categories).sort(), [...slugs].sort(), "Missing icon category");
assert.deepEqual(Object.keys(layers).sort(), [...slugs].sort(), "Missing duotone artwork");
assert.deepEqual(
  readdirSync(directory).filter(name => name.endsWith(".svg")).sort(),
  slugs.flatMap(slug => [slug + ".svg", slug + "-filled.svg"]).sort(),
  "Each icon needs an outline, a fill and a catalog entry",
);

function draw(weight, path, duo) {
  const paint = weight === "fill"
    ? 'fill="currentColor"'
    : `fill="none" stroke="currentColor" stroke-width="${widths[weight]}" stroke-linecap="round" stroke-linejoin="round"`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" ${paint}>`;
  const secondary = duo?.stroke ? 'fill="none" stroke="currentColor"' : 'fill="currentColor" stroke="none"';
  const tint = duo ? `<path d="${duo.secondary}" ${secondary} opacity="${defaultOpacity}"/>` : "";
  return svg + tint + `<path d="${path}"/></svg>`;
}

const pathData = /^[Mm][MmZzLlHhVvCcSsQqTtAa0-9., +-]+$/;
function source(slug, weight) {
  const svg = read(directory + "/" + slug + ".svg").trim();
  const path = svg.match(/<path d="([^"]+)"/)?.[1];
  assert.match(path, pathData, "Invalid path in " + slug);
  assert.equal(svg.replace(/>\s+</g, "><"), draw(weight, path), "Unexpected SVG structure in " + slug);
  return path;
}

const modules = new Map();
const assets = new Map();
const icons = slugs.map(slug => {
  assert.match(slug, /^[a-z]+(-[a-z]+)*$/);
  assert.match(categories[slug], /^[A-Za-z ]+$/);
  assert.ok(Array.isArray(catalog[slug]) && catalog[slug].every(tag => typeof tag === "string" && tag.length > 0));
  const name = pascal(slug);
  const outline = source(slug, "regular");
  const fill = source(slug + "-filled", "fill");
  const layer = layers[slug];
  const primary = layer.primary ?? outline;
  const secondary = layer.secondary === "primary" ? primary : layer.secondary;
  assert.match(primary, pathData);
  assert.match(secondary, pathData);
  const duotone = { primary, secondary, stroke: layer.stroke ?? false };
  assert.equal(typeof duotone.stroke, "boolean");
  modules.set(slug, { name, art: { outline, fill, duotone } });

  const variants = {};
  for (const weight of weights) {
    const suffix = weight === "fill" ? "filled" : weight;
    const id = slug + "-" + suffix;
    const duo = weight === "duotone" ? duotone : undefined;
    const path = duo?.primary ?? (weight === "fill" ? fill : outline);
    const art = duo ? { weight, path, secondary, stroke: duo.stroke } : { weight, path };
    modules.set(id, { name: pascal(id), art });
    const svg = draw(weight, path, duo);
    assets.set(id, svg);
    if (weight === "regular") assets.set(slug, svg);
    variants[weight] = { id, svg };
  }
  return { slug, name, tags: catalog[slug], variants };
});

// Clean only obsolete generated entry points after a rename.
function prepare(dir, entries, pattern) {
  mkdirSync(dir, { recursive: true });
  for (const file of readdirSync(dir)) {
    const match = pattern.exec(file);
    if (match && !entries.has(match[1])) unlinkSync(dir + "/" + file);
  }
}
prepare("packages/svg/dist", assets, /^([a-z-]+)\.svg$/);
for (const [id, svg] of assets) writeFileSync("packages/svg/dist/" + id + ".svg", svg + "\n");

const entries = new Set([...modules.keys(), "index", "weights"]);
prepare(generated, entries, /^([a-z-]+)\.ts$/);
prepare("packages/react/dist", entries, /^([a-z-]+)\.(?:d\.ts|js)$/);
copyFileSync("packages/react/createIcon.ts", generated + "/createIcon.ts");
writeFileSync(generated + "/weights.ts", `export const widths = ${JSON.stringify(widths)} as const;
export type IconWeight = keyof typeof widths;
export const defaultOpacity = ${defaultOpacity};
`);
const index = ['export type { IconProps } from "./createIcon.js";', 'export type { IconWeight } from "./weights.js";'];
for (const [id, { name, art }] of modules) {
  const code = `import { createIcon } from "./createIcon.js";
export const ${name} = /* @__PURE__ */ createIcon("${name}", ${JSON.stringify(art)});
`;
  writeFileSync(generated + "/" + id + ".ts", code);
  index.push(`export { ${name} } from "./${id}.js";`);
}
writeFileSync(generated + "/index.ts", index.join("\n") + "\n");
for (const pkg of ["svg", "react"]) copyFileSync("LICENSE", "packages/" + pkg + "/LICENSE");

// Share the exact geometry used by React without requiring a consumer to parse SVG markup.
const manifest = JSON.stringify({
  schemaVersion: 1,
  version,
  license,
  family: "Soft",
  viewBox: [0, 0, 20, 20],
  widths,
  defaultOpacity,
  icons: icons.map(({ slug, name, tags }) => ({
    slug, name, tags, category: categories[slug], paths: modules.get(slug).art,
  })),
}, null, 2) + "\n";
mkdirSync("dist", { recursive: true });
writeFileSync("dist/manifest.json", manifest);
writeFileSync("packages/svg/manifest.json", manifest);
mkdirSync("docs", { recursive: true });
writeFileSync("docs/soft.svg", specimen(icons, weights));

const preview = read("preview/template.html")
  .replace("/* CSS */", () => read("preview/style.css"))
  .replace("/* CATALOG */", () => JSON.stringify({ icons, widths, defaultOpacity }).replaceAll("<", "\\u003c"))
  .replace("/* JS */", () => read("preview/preview.js"));
writeFileSync("dist/index.html", preview);
console.log(`Built ${icons.length} Soft icons in ${weights.length} weights and dist/index.html`);
