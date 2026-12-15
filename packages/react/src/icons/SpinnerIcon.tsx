import * as React from "react";
import { cx } from "../lib/cx";
import "../tokens.css";
import "./SpinnerIcon.css";

/** Props of {@link SpinnerIcon}: the same as every icon in this entry. */
export interface SpinnerIconProps extends React.SVGAttributes<SVGElement> {
	children?: never;
	/**
	 * Stroke color of the ring and its arc.
	 * @default "currentColor"
	 */
	color?: string;
}

/**
 * A spinning ring for a loading state, the replacement for `Loader` from
 * `@servicenow/react-components`. It follows the conventions of the other
 * icons (a `forwardRef` `<svg>`, 15×15 by default, `currentColor`), and its
 * `ds-spinner` class turns it. Under `prefers-reduced-motion: reduce` it turns
 * three times slower.
 *
 * It has no accessible name. On its own, give it `role="status"` and an
 * `aria-label` such as "Loading"; next to a text label, set
 * `aria-hidden="true"`.
 */
export const SpinnerIcon = React.forwardRef<SVGSVGElement, SpinnerIconProps>(
	({ color = "currentColor", className, ...props }, ref) => (
		// biome-ignore lint/a11y/noSvgWithoutTitle: like the other icons, the caller names it (role="status" + aria-label) or hides it (aria-hidden).
		<svg
			ref={ref}
			width="15"
			height="15"
			viewBox="0 0 15 15"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className={cx("ds-spinner", className)}
			{...props}
		>
			<circle
				cx="7.5"
				cy="7.5"
				r="6"
				stroke={color}
				strokeOpacity="0.25"
				strokeWidth="1.5"
			/>
			<path
				d="M13.5 7.5a6 6 0 0 0-6-6"
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	),
);
SpinnerIcon.displayName = "SpinnerIcon";
