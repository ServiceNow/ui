import type React from "react";
import { cx } from "../../lib/cx";
import { visuallyHidden } from "../../lib/visuallyHidden";

/** Semantic color of a stat. */
export type StatTone =
	| "neutral"
	| "accent"
	| "positive"
	| "negative"
	| "caution";

export interface StatProps
	extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
	/** The count or figure, shown with emphasis before the label. */
	value: React.ReactNode;
	/** What the value counts, such as "available". */
	label: React.ReactNode;
	/**
	 * Semantic color.
	 * @default "neutral"
	 */
	tone?: StatTone;
}

export function Stat({
	value,
	label,
	tone = "neutral",
	className,
	"aria-label": ariaLabel,
	...rest
}: StatProps) {
	const hiddenLabel = ariaLabel && !rest.role ? ariaLabel : undefined;
	const labelProps = hiddenLabel ? {} : { "aria-label": ariaLabel };
	const hideVisibleText = hiddenLabel ? true : undefined;
	return (
		<span
			className={cx("ds-stat", `ds-stat--${tone}`, className)}
			{...labelProps}
			{...rest}
		>
			<span className="ds-stat__value" aria-hidden={hideVisibleText}>
				{value}
			</span>{" "}
			<span className="ds-stat__label" aria-hidden={hideVisibleText}>
				{label}
			</span>
			{hiddenLabel ? (
				<span className="ds-stat__sr-label" style={visuallyHidden}>
					{hiddenLabel}
				</span>
			) : null}
		</span>
	);
}
