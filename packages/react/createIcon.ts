import { createElement, forwardRef, type ComponentPropsWithoutRef } from "react";
import { widths, defaultOpacity, type IconWeight } from "./weights.js";

export type IconProps = Omit<ComponentPropsWithoutRef<"svg">, "children"> & {
  size?: number | string;
  weight?: IconWeight;
  secondaryColor?: string;
  secondaryOpacity?: number;
};

type Duotone = { primary: string; secondary: string; stroke: boolean };
type Art = { outline: string; fill: string; duotone: Duotone };
type Fixed = { weight: Exclude<IconWeight, "duotone">; path: string }
  | { weight: "duotone"; path: string; secondary: string; stroke: boolean };

function resolve(art: Art | Fixed, weight: IconWeight): Fixed {
  if ("weight" in art) return art;
  if (weight === "fill") return { weight, path: art.fill };
  if (weight === "duotone") {
    const { primary, secondary, stroke } = art.duotone;
    return { weight, path: primary, secondary, stroke };
  }
  return { weight, path: art.outline };
}

export function createIcon<T extends Art | Fixed>(name: string, art: T) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(
    (props, ref) => {
      const {
        size = 20, weight: requested = "regular", strokeWidth,
        secondaryColor = "currentColor", secondaryOpacity = defaultOpacity,
        ...svg
      } = props;
      const drawing = resolve(art, requested);
      const { weight, path } = drawing;
      const labelled = svg["aria-label"] || svg["aria-labelledby"];
      const paint = weight === "fill"
        ? { fill: "currentColor" }
        : {
            fill: "none",
            stroke: "currentColor",
            strokeWidth: strokeWidth ?? widths[weight],
            strokeLinecap: "round",
            strokeLinejoin: "round",
          };

      return createElement(
        "svg",
        {
          xmlns: "http://www.w3.org/2000/svg",
          width: size,
          height: size,
          viewBox: "0 0 20 20",
          focusable: "false",
          "aria-hidden": labelled ? undefined : true,
          role: labelled ? "img" : undefined,
          ...paint,
          ...svg,
          ref,
        },
        drawing.weight === "duotone" && createElement("path", {
          d: drawing.secondary,
          fill: drawing.stroke ? "none" : secondaryColor,
          stroke: drawing.stroke ? secondaryColor : "none",
          opacity: secondaryOpacity,
        }),
        createElement("path", { d: path }),
      );
    },
  );
  Icon.displayName = name;
  return Icon as React.ForwardRefExoticComponent<
    (T extends Fixed ? Omit<IconProps, "weight"> : IconProps) & React.RefAttributes<SVGSVGElement>
  >;
}
