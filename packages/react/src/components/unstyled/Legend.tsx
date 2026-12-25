import type React from "react";
import { cx } from "../../lib/cx";

/** Direction the legend lays out its items. */
export type LegendOrientation = "horizontal" | "vertical";

export interface LegendProps extends React.HTMLAttributes<HTMLUListElement> {
	/**
	 * Lay the items out in a wrapping row or a single column.
	 * @default "horizontal"
	 */
	orientation?: LegendOrientation;
}

export function Legend({
	orientation = "horizontal",
	className,
	...rest
}: LegendProps) {
	return (
		<ul
			className={cx("ds-legend", `ds-legend--${orientation}`, className)}
			{...rest}
		/>
	);
}

export interface LegendItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
	/** Any CSS color for the swatch, such as `var(--ds-color-positive-7)`. */
	color: string;
}

export function LegendItem({
	color,
	className,
	children,
	...rest
}: LegendItemProps) {
	return (
		<li className={cx("ds-legend__item", className)} {...rest}>
			<span
				className="ds-legend__swatch"
				style={{ backgroundColor: color }}
				aria-hidden
			/>
			<span className="ds-legend__label">{children}</span>
		</li>
	);
}
