import * as RadixToggle from "@radix-ui/react-toggle";
import * as RadixToggleGroup from "@radix-ui/react-toggle-group";
import React from "react";
import { cx } from "../../lib/cx";
import { useGroupFieldA11y } from "./useGroupFieldA11y";

/**
 * A standalone two-state button (bold, mute, …). Controlled via `pressed` /
 * `onPressedChange`. For one-of-many or multi-select sets use
 * {@link ToggleGroup} instead.
 */
export interface ToggleProps
	extends React.ComponentPropsWithoutRef<typeof RadixToggle.Root> {}

export const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(
	function Toggle({ className, ...rest }, ref) {
		return (
			<RadixToggle.Root
				ref={ref}
				className={cx("ds-toggle", className)}
				{...rest}
			/>
		);
	},
);

/**
 * A segmented set of {@link ToggleGroupItem}s. `type="single"` behaves like a
 * radio group (`value` is a string); `type="multiple"` allows any combination
 * (`value` is a string array).
 */
export type ToggleGroupProps = React.ComponentPropsWithoutRef<
	typeof RadixToggleGroup.Root
>;

export const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(
	function ToggleGroup(props, ref) {
		const { className, ...rest } = props as ToggleGroupProps & {
			className?: string;
		};
		const groupAria = useGroupFieldA11y(rest);
		return (
			<RadixToggleGroup.Root
				ref={ref}
				className={cx("ds-toggle-group", className)}
				{...(rest as ToggleGroupProps)}
				{...groupAria}
			/>
		);
	},
);

/** One segment of a {@link ToggleGroup}, identified by its `value`. */
export interface ToggleGroupItemProps
	extends React.ComponentPropsWithoutRef<typeof RadixToggleGroup.Item> {}

export const ToggleGroupItem = React.forwardRef<
	HTMLButtonElement,
	ToggleGroupItemProps
>(function ToggleGroupItem({ className, ...rest }, ref) {
	return (
		<RadixToggleGroup.Item
			ref={ref}
			className={cx("ds-toggle", className)}
			{...rest}
		/>
	);
});
