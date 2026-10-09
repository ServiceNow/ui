import type React from "react";
import { cx } from "../../lib/cx";

/** Semantic heading level. Sets the rendered tag (`h1`-`h6`). */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

const TAGS = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
	/**
	 * Semantic level — sets the rendered tag and its default size. A page
	 * should have exactly one `level={1}`, naming the page itself; nest
	 * section and subsection titles under it at `2`, `3`, and so on without
	 * skipping a level.
	 * @default 1
	 */
	level?: HeadingLevel;
}

export function Heading({ level = 1, className, ...rest }: HeadingProps) {
	const Tag = TAGS[level - 1];
	return (
		<Tag
			className={cx("ds-heading", `ds-heading--h${level}`, className)}
			{...rest}
		/>
	);
}
