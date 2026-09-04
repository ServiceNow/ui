import * as RadixRadio from "@radix-ui/react-radio-group";
import React from "react";
import { cx } from "../../lib/cx";

/**
 * The group wrapper. Owns the selected `value` and the arrow-key roving
 * focus shared by its {@link RadioGroupItem} children. Defaults `orientation` to
 * `"vertical"`, which also drives the stacked vs. inline layout.
 */
export interface RadioGroupProps
	extends React.ComponentPropsWithoutRef<typeof RadixRadio.Root> {}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
	function RadioGroup({ className, orientation = "vertical", ...rest }, ref) {
		return (
			<RadixRadio.Root
				ref={ref}
				orientation={orientation}
				className={cx(
					"ds-radio-group",
					orientation === "horizontal" && "ds-radio-group--horizontal",
					className,
				)}
				{...rest}
			/>
		);
	},
);

export interface RadioGroupItemProps
	extends React.ComponentPropsWithoutRef<typeof RadixRadio.Item> {
	/**
	 * Text rendered in a `<label>` wired to the radio, so clicking it selects.
	 * Omit to render the bare radio and supply your own label.
	 */
	label?: React.ReactNode;
}

export const RadioGroupItem = React.forwardRef<
	HTMLButtonElement,
	RadioGroupItemProps
>(function RadioGroupItem({ className, label, id, ...rest }, ref) {
	const generatedId = React.useId();
	const radioId = id ?? generatedId;

	const control = (
		<RadixRadio.Item
			ref={ref}
			id={radioId}
			className={cx("ds-radio", className)}
			{...rest}
		>
			<RadixRadio.Indicator className="ds-radio__indicator" />
		</RadixRadio.Item>
	);

	if (label === undefined) return control;

	return (
		<label
			className="ds-radio-row"
			htmlFor={radioId}
			data-disabled={rest.disabled || undefined}
		>
			{control}
			<span>{label}</span>
		</label>
	);
});
