import type React from "react";
import { cx } from "../../lib/cx";

/** Semantic color of a badge. `outline` is the low-emphasis, borderless-fill variant. */
export type BadgeTone =
	| "neutral"
	| "accent"
	| "positive"
	| "negative"
	| "caution"
	| "outline";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
	/**
	 * Semantic color.
	 * @default "neutral"
	 */
	tone?: BadgeTone;
	/**
	 * Show a leading status dot before the label.
	 * @default false
	 */
	dot?: boolean;
}

export function Badge({
	tone = "neutral",
	dot = false,
	className,
	children,
	...rest
}: BadgeProps) {
	return (
		<span className={cx("ds-badge", `ds-badge--${tone}`, className)} {...rest}>
			{dot ? <span className="ds-badge__dot" aria-hidden /> : null}
			{children}
		</span>
	);
}
