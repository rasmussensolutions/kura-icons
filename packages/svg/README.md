# @kura-icons/svg

Standalone Kura Soft SVGs in six weights. Use them without a framework or load the entire catalog as JSON.

```sh
npm install @kura-icons/svg
```

## Files

```js
import bookmark from "@kura-icons/svg/bookmark.svg";
import saved from "@kura-icons/svg/bookmark-filled.svg";
```

The example assumes your bundler imports SVGs as URLs. The source files are in `dist/` inside the installed package. For icons that inherit the surrounding text color, insert the SVG inline.

Every icon has an unsuffixed Regular alias and six filenames ending in `-thin.svg`, `-light.svg`, `-regular.svg`, `-bold.svg`, `-filled.svg` or `-duotone.svg`. The React weight for Filled is `fill`.

## Manifest

```js
import manifest from "@kura-icons/svg/manifest.json" with { type: "json" };

const bookmarks = manifest.icons.filter(icon => icon.tags.includes("save"));
```

The same file is available in the repository after a build at `dist/manifest.json`. The smaller `@kura-icons/svg/catalog.json` maps slugs to search terms.

| Field | Meaning |
| --- | --- |
| `schemaVersion` | Integer format revision, currently 1 |
| `version` | Shared npm package version |
| `family`, `license`, `viewBox` | Soft, MIT and the four SVG view box numbers |
| `widths` | Stroke widths keyed by React weight, with `null` for solid fill |
| `defaultOpacity` | Opacity of the secondary duotone layer |
| `icons` | Ordered entries with `name`, `slug`, `tags`, `category` and `paths` |

Each entry's `paths` holds SVG path data. For outline weights, stroke `outline` with round caps and joins and no fill. For solid icons, fill `fill` without a stroke. For duotone, draw `duotone.secondary` first at the secondary opacity. Stroke it if `duotone.stroke` is true, otherwise fill it. Then stroke `duotone.primary` at full opacity. The primary path can differ from the regular outline.

### Verify a published release

From v0.1.1 onward, resolve the detached signature with `import.meta.resolve("@kura-icons/svg/manifest.sig")`. The signature is added by the approved publishing job. Local builds are unsigned. Use the signature with the exact manifest bytes and the React archive integrity from the matching version. Follow the [signing instructions](https://github.com/rasmussensolutions/kura-icons/blob/main/docs/releases.md#release-signing) and pin the public key independently.

For a remote catalog, pin the package version, check the schema and version, and validate the entries before replacing a working copy. Assign the paths to SVG `d` attributes.

[Source and preview](https://github.com/rasmussensolutions/kura-icons) · [MIT license](https://github.com/rasmussensolutions/kura-icons/blob/main/LICENSE)
