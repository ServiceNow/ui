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

const ARROW_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
	function RadioGroup(
		{ className, orientation = "vertical", onKeyDown, ...rest },
		ref,
	) {
		return (
			<RadixRadio.Root
				ref={ref}
				orientation={orientation}
				onKeyDown={(e) => {
					onKeyDown?.(e);
					if (!ARROW_KEYS.includes(e.key)) return;
					// Radix checks an item on focus only while an arrow key is held
					// (a flag set on keydown, cleared on keyup), but RovingFocus moves
					// focus in a setTimeout. A quick keydown/keyup (automation, some
					// assistive tech, on-screen keyboards) clears the flag first, so
					// the item gets focus without being checked. Radix 1.5.4 has the
					// same code. This timer is queued after Radix's, so it runs after
					// focus has moved; it checks the focused radio only if Radix
					// didn't, so `onValueChange` never fires twice.
					const from = e.target;
					const group = e.currentTarget;
					const doc = group.ownerDocument;
					setTimeout(() => {
						const to = doc.activeElement;
						if (
							to instanceof HTMLElement &&
							to !== from &&
							to.getAttribute("role") === "radio" &&
							to.getAttribute("aria-checked") !== "true" &&
							group.contains(to)
						) {
							to.click();
						}
					});
				}}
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
