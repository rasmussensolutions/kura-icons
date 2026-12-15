# @kura-icons/react

Rounded React icons with TypeScript declarations and six weights. Each component renders an inline SVG and works in server-rendered markup. Requires React 18 or later and an ES module toolchain.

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

The `weight` prop accepts six values. Regular is the default.

| Weight | Stroke at 20 px | Fixed import |
| --- | --- | --- |
| `thin` | 0.9 | `HeartThin` |
| `light` | 1.25 | `HeartLight` |
| `regular` | 1.6 | `HeartRegular` |
| `bold` | 2.2 | `HeartBold` |
| `fill` | Solid | `HeartFilled` |
| `duotone` | 1.6 with a 22% secondary layer | `HeartDuotone` |

Use `strokeWidth` to override any stroke. The solid variant ignores this prop. Duotone uses the inherited text color for both layers by default. Pass `secondaryColor` and an opacity from 0 to 1 to change the second layer. On open shapes such as Check and ArrowUpRight, the secondary layer draws part of the symbol. Check contrast on the intended background.

```tsx
import { Heart } from "@kura-icons/react";
import { BoardDuotone } from "@kura-icons/react/board-duotone";

const like = <Heart weight="light" strokeWidth={1.35} />;
const board = <BoardDuotone size={24} secondaryColor="#2563eb" secondaryOpacity={0.4} />;
```

Use fixed imports when the weight never changes. Each fixed module includes only the geometry for that weight. The dynamic component carries the artwork for all six. The package also exports the types `IconWeight` and `IconProps`.

Each icon also has a direct named import, such as `import { Heart } from "@kura-icons/react/heart"`. The components forward SVG props and refs. They inherit text color and are decorative by default. Give standalone informative icons an `aria-label` or `aria-labelledby`. Label the control itself for icon buttons.

## Release integrity

The [matching SVG package](https://www.npmjs.com/package/@kura-icons/svg) ships a detached signature covering the icon manifest and this React archive’s npm integrity value. See the [release signing guide](https://github.com/rasmussensolutions/kura-icons/blob/main/docs/releases.md#release-signing).

## Default values

The default size is 20. Pass a number for pixels or a string such as `"1em"`. Set the text color with CSS or the `color` prop. A duotone's secondary layer uses `currentColor` at 0.22 opacity by default.

[Source and preview](https://github.com/rasmussensolutions/kura-icons) · [MIT license](https://github.com/rasmussensolutions/kura-icons/blob/main/LICENSE)
