import * as RadixSlider from "@radix-ui/react-slider";
import React from "react";
import { cx } from "../../lib/cx";

/**
 * `value` / `defaultValue` are arrays, one entry per thumb, so a two-element
 * array renders a range slider. With neither set, one thumb renders at `min`.
 */
export interface SliderProps
	extends React.ComponentPropsWithoutRef<typeof RadixSlider.Root> {
	/**
	 * Accessible name per thumb, index-aligned with `value`/`defaultValue`.
	 * Name both ends of a range with this (`["Minimum age", "Maximum age"]`).
	 */
	thumbLabels?: string[];
	/**
	 * Visible label rendered above the slider. A single thumb takes its
	 * accessible name from it (an explicit `aria-label` / `aria-labelledby`
	 * still wins); a range is grouped under it, and each thumb keeps its own
	 * name from `thumbLabels`. Omit to render the bare slider.
	 */
	label?: React.ReactNode;
}

export const Slider = React.forwardRef<HTMLSpanElement, SliderProps>(
	function Slider(
		{
			className,
			defaultValue,
			value,
			thumbLabels,
			label,
			"aria-label": ariaLabel,
			"aria-labelledby": ariaLabelledBy,
			...rest
		},
		ref,
	) {
		const values = value ?? defaultValue ?? [50];
		const isRange = values.length > 1;

		const generatedId = React.useId();
		const labelId = label === undefined ? undefined : `${generatedId}-label`;
		// The visible label is the fallback name: an explicit aria-labelledby
		// or aria-label from the caller takes precedence over it.
		const labelledBy =
			ariaLabelledBy ?? (ariaLabel === undefined ? labelId : undefined);

		// Radix puts `role="slider"` on the Thumb, so the thumb — not the root —
		// is what assistive tech names. A lone thumb *is* the control, so it takes
		// the control's own name; a range needs one name per thumb, and falls back
		// to positions when the caller hasn't named them.
		const thumbName = (i: number): Record<string, string> => {
			const explicit = thumbLabels?.[i];
			if (explicit) return { "aria-label": explicit };
			if (values.length === 1) {
				// `aria-labelledby` takes precedence in accessible-name computation.
				if (labelledBy) return { "aria-labelledby": labelledBy };
				if (ariaLabel) return { "aria-label": ariaLabel };
			}
			return { "aria-label": `Value ${i + 1}` };
		};

		const slider = (
			<RadixSlider.Root
				ref={ref}
				className={cx("ds-slider", className)}
				defaultValue={defaultValue}
				value={value}
				aria-label={ariaLabel}
				aria-labelledby={labelledBy}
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

		if (label === undefined) return slider;

		// A range's thumbs are each named by thumbLabels, so the visible label
		// names the group they belong to instead. A single thumb is already
		// named by the label, and an extra group would only repeat it.
		return (
			<div
				className="ds-slider-field"
				{...(isRange && { role: "group", "aria-labelledby": labelId })}
				data-disabled={rest.disabled || undefined}
			>
				<span id={labelId} className="ds-slider-field__label">
					{label}
				</span>
				{slider}
			</div>
		);
	},
);
