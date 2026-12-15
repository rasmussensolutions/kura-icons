# Kura Icons

Soft is a family of rounded interface icons drawn on a 20 × 20 grid. Use the same shape in a quiet toolbar, a bold action or a filled selection. All six weights are free under the [MIT license](LICENSE).

![The ten Kura Soft icons in Thin, Light, Regular, Bold, Filled and Duotone](docs/soft.svg)

## Choose a package

| Package | Includes |
| --- | --- |
| [`@kura-icons/react`](packages/react) | Typed React components, dynamic weights and individual imports |
| [`@kura-icons/svg`](packages/svg) | Standalone SVGs, search tags and a versioned JSON manifest |

## Try the collection locally

```sh
git clone https://github.com/rasmussensolutions/kura-icons.git
cd kura-icons
bun install --frozen-lockfile
bun run build
```

Use Bun 1.3.14 and Node.js 24. Open `dist/index.html` in a browser to compare weights, adjust the stroke or tint, copy JSX and download SVGs. The gallery runs offline.

## React

```sh
npm install @kura-icons/react
```

```tsx
import { Bookmark } from "@kura-icons/react";

export function SaveButton({ saved, onToggle }: { saved: boolean; onToggle: () => void }) {
  return (
    <button type="button" aria-label="Save" aria-pressed={saved} onClick={onToggle}>
      <Bookmark size={20} weight={saved ? "fill" : "regular"} />
    </button>
  );
}
```

Use a dynamic component for a state change or a fixed import such as `import { HeartDuotone } from "@kura-icons/react/heart-duotone"` for a single weight. See the [React guide](packages/react/README.md) for colors, strokes and accessible labels.

## SVG

```sh
npm install @kura-icons/svg
```

```js
import heartUrl from "@kura-icons/svg/heart-filled.svg";
```

This example assumes a bundler that imports SVGs as asset URLs. You can also copy the files directly from `packages/svg/dist` after building. For galleries and design tools, the [manifest](packages/svg/README.md#manifest) contains all the geometry in one file.

## Contributing

[Draw an icon](CONTRIBUTING.md) · [Request an icon](https://github.com/rasmussensolutions/kura-icons/issues/new) · [Release guide](docs/releases.md)

The icon artwork, React components and build tools are [MIT licensed](LICENSE).
