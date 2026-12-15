# Contributing to Kura Icons

For an icon request, include the action it represents, where you would use it and a few likely search terms. For a drawing, start with original work you can contribute under the project's [MIT license](LICENSE).

## Drawing Soft

- Draw on a 20 × 20 grid. Most strokes sit between 2 and 18. Balance circles, diagonals and narrow symbols by eye.
- Use a 1.6-unit outline, round caps and joins. Ease corners into straight edges. Keep small gaps visible at 16 px.
- Use the same optical center for paired states. Compare Bookmark with BookmarkFilled and Heart with HeartFilled. Draw the outside contour of filled variants so the silhouette stays steady.
- Keep each icon in a single compound path using the existing SVG envelope. Use lowercase kebab-case filenames and reserve the `-filled` suffix for solid variants.
- Define the duotone layer in [duotone.json](packages/svg/duotone.json). The optional `primary` path defaults to the outline. Set `secondary` to a closed path or the string `"primary"` to tint the same silhouette. For split strokes supply both paths and set `stroke` to true.
- Add the filename stem and search terms once per concept to [catalog.json](packages/svg/catalog.json) and a category to [categories.json](packages/svg/categories.json). Check light and dark previews and run the tests. The React modules and preview are generated from the SVG files.

## Review the result

Use Node.js 24 and Bun 1.3.14.

```sh
bun install --frozen-lockfile
bun run release:check
```

Open `dist/index.html` and check each weight at 16, 20 and 48 px in light and dark modes. Inspect the gaps, compare related icons and verify the filled variant stays centered. Include a screenshot with the proposed change.

The build refreshes [the README specimen](docs/soft.svg) from the first ten icons in catalog order. Commit the regenerated specimen if it changed. The build outputs in `dist` and the React modules in `generated` are ignored.

`bun run test` runs the component, type and manifest checks. The release check also extracts both npm archives into a temporary project and runs the tests against the files users will receive.
