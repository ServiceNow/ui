import * as RadixSwitch from "@radix-ui/react-switch";
import React from "react";
import { cx } from "../../lib/cx";

export interface SwitchProps
	extends React.ComponentPropsWithoutRef<typeof RadixSwitch.Root> {
	/**
	 * Text rendered in a `<label>` wired to the switch, so clicking it toggles.
	 * Omit to render the bare switch and supply your own label.
	 */
	label?: React.ReactNode;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
	function Switch({ className, label, id, ...rest }, ref) {
		const generatedId = React.useId();
		const switchId = id ?? generatedId;

		const control = (
			<RadixSwitch.Root
				ref={ref}
				id={switchId}
				className={cx("ds-switch", className)}
				{...rest}
			>
				<RadixSwitch.Thumb className="ds-switch__thumb" />
			</RadixSwitch.Root>
		);

		if (label === undefined) return control;

		return (
			<label
				className="ds-switch-row"
				htmlFor={switchId}
				data-disabled={rest.disabled || undefined}
			>
				{control}
				<span>{label}</span>
			</label>
		);
	},
);
