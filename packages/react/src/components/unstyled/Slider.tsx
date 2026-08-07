import * as RadixSlider from "@radix-ui/react-slider";
import React from "react";
import { cx } from "../../lib/cx";

/**
 * `value` / `defaultValue` are arrays — one entry per thumb, so a two-element
 * array renders a range slider. Falls back to `[50]` when neither is given.
 */
export interface SliderProps
	extends React.ComponentPropsWithoutRef<typeof RadixSlider.Root> {}

export const Slider = React.forwardRef<HTMLSpanElement, SliderProps>(
	function Slider({ className, defaultValue, value, ...rest }, ref) {
		const values = value ?? defaultValue ?? [50];
		return (
			<RadixSlider.Root
				ref={ref}
				className={cx("ds-slider", className)}
				defaultValue={defaultValue}
				value={value}
				{...rest}
			>
				<RadixSlider.Track className="ds-slider__track">
					<RadixSlider.Range className="ds-slider__range" />
				</RadixSlider.Track>
				{values.map((_, i) => (
					<RadixSlider.Thumb
						key={i}
						className="ds-slider__thumb"
						aria-label={`Value ${i + 1}`}
					/>
				))}
			</RadixSlider.Root>
		);
	},
);
