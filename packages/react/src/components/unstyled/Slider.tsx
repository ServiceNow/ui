import * as RadixSlider from "@radix-ui/react-slider";
import React from "react";
import { cx } from "../../lib/cx";

/**
 * `value` / `defaultValue` are arrays — one entry per thumb, so a two-element
 * array renders a range slider. Falls back to `[50]` when neither is given.
 */
export interface SliderProps
	extends React.ComponentPropsWithoutRef<typeof RadixSlider.Root> {
	/**
	 * Accessible name per thumb, index-aligned with `value`/`defaultValue`.
	 * Name both ends of a range with this (`["Minimum age", "Maximum age"]`).
	 */
	thumbLabels?: string[];
}

export const Slider = React.forwardRef<HTMLSpanElement, SliderProps>(
	function Slider(
		{
			className,
			defaultValue,
			value,
			thumbLabels,
			"aria-label": ariaLabel,
			"aria-labelledby": ariaLabelledBy,
			...rest
		},
		ref,
	) {
		const values = value ?? defaultValue ?? [50];

		// Radix puts `role="slider"` on the Thumb, so the thumb — not the root —
		// is what assistive tech names. A lone thumb *is* the control, so it takes
		// the control's own name; a range needs one name per thumb, and falls back
		// to positions when the caller hasn't named them.
		const thumbName = (i: number): Record<string, string> => {
			const explicit = thumbLabels?.[i];
			if (explicit) return { "aria-label": explicit };
			if (values.length === 1) {
				// `aria-labelledby` takes precedence in accessible-name computation.
				if (ariaLabelledBy) return { "aria-labelledby": ariaLabelledBy };
				if (ariaLabel) return { "aria-label": ariaLabel };
			}
			return { "aria-label": `Value ${i + 1}` };
		};

		return (
			<RadixSlider.Root
				ref={ref}
				className={cx("ds-slider", className)}
				defaultValue={defaultValue}
				value={value}
				aria-label={ariaLabel}
				aria-labelledby={ariaLabelledBy}
				{...rest}
			>
				<RadixSlider.Track className="ds-slider__track">
					<RadixSlider.Range className="ds-slider__range" />
				</RadixSlider.Track>
				{values.map((_, i) => (
					<RadixSlider.Thumb
						key={i}
						className="ds-slider__thumb"
						{...thumbName(i)}
					/>
				))}
			</RadixSlider.Root>
		);
	},
);
