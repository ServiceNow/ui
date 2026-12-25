import type React from "react";
import { cx } from "../../lib/cx";
import { visuallyHidden } from "../../lib/visuallyHidden";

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
	const hiddenLabel = ariaLabel && !rest.role ? ariaLabel : undefined;
	const labelProps = hiddenLabel ? {} : { "aria-label": ariaLabel };
	return (
		<span
			className={cx(
				"ds-badge",
				`ds-badge--${tone}`,
				`ds-badge--${size}`,
				className,
			)}
			{...labelProps}
			{...rest}
		>
			{dot ? <span className="ds-badge__dot" aria-hidden /> : null}
			{hiddenLabel ? (
				<>
					{children == null ? null : <span aria-hidden>{children}</span>}
					<span className="ds-badge__sr-label" style={visuallyHidden}>
						{hiddenLabel}
					</span>
				</>
			) : (
				children
			)}
		</span>
	);
}
