import { createRef } from "react";
import { Bookmark, HeartFilled, Heart, type IconProps, type IconWeight } from "@kura-icons/react";
import { ArrowUpRight } from "@kura-icons/react/arrow-up-right";
import { BoardDuotone } from "@kura-icons/react/board-duotone";
import { BookmarkThin } from "@kura-icons/react/bookmark-thin";

const props: IconProps = { size: "1em", strokeWidth: 1.8 };
<Bookmark {...props} ref={createRef<SVGSVGElement>()} aria-label="Save" />;
<HeartFilled size={16} color="tomato" />;
<ArrowUpRight className="link" />;

const weight: IconWeight = "duotone";
<Heart weight={weight} secondaryColor="#7864fe" secondaryOpacity={0.4} />;
<BoardDuotone secondaryOpacity={0.3} />;
<BookmarkThin strokeWidth={0.85} />;
// @ts-expect-error Fixed variants cannot switch weight.
<HeartFilled weight="bold" />;
// @ts-expect-error Unsupported weight.
<Bookmark weight="heavy" />;
