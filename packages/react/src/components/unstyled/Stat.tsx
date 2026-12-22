import type React from "react";
import { cx } from "../../lib/cx";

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
	...rest
}: StatProps) {
	return (
		<span className={cx("ds-stat", `ds-stat--${tone}`, className)} {...rest}>
			<span className="ds-stat__value">{value}</span>{" "}
			<span className="ds-stat__label">{label}</span>
		</span>
	);
}
