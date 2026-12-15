import type React from "react";
import { cx } from "../../lib/cx";

/** Semantic color of a badge. `outline` is the low-emphasis variant: a transparent background with a `currentColor` border. */
export type BadgeTone =
	| "neutral"
	| "accent"
	| "positive"
	| "negative"
	| "caution"
	| "outline";

/** Badge height scale: xs 16, sm 20, md 24, lg 28px. */
export type BadgeSize = "xs" | "sm" | "md" | "lg";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
	/**
	 * Semantic color.
	 * @default "neutral"
	 */
	tone?: BadgeTone;
	/**
	 * Height/text scale.
	 * @default "sm"
	 */
	size?: BadgeSize;
	/**
	 * Show a leading status dot before the label.
	 * @default false
	 */
	dot?: boolean;
}

export function Badge({
	tone = "neutral",
	size = "sm",
	dot = false,
	className,
	children,
	"aria-label": ariaLabel,
	...rest
}: BadgeProps) {
	return (
		<span
			className={cx(
				"ds-badge",
				`ds-badge--${tone}`,
				`ds-badge--${size}`,
				className,
			)}
			{...rest}
		>
			{dot ? <span className="ds-badge__dot" aria-hidden /> : null}
			{ariaLabel ? (
				<>
					<span aria-hidden>{children}</span>
					<span className="ds-badge__sr-label">{ariaLabel}</span>
				</>
			) : (
				children
			)}
		</span>
	);
}
