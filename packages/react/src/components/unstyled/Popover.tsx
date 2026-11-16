import * as RadixPopover from "@radix-ui/react-popover";
import React from "react";
import { cx } from "../../lib/cx";

export const Popover = RadixPopover.Root;
export const PopoverTrigger = RadixPopover.Trigger;
export const PopoverClose = RadixPopover.Close;
export const PopoverAnchor = RadixPopover.Anchor;

export interface PopoverContentProps
	extends React.ComponentPropsWithoutRef<typeof RadixPopover.Content> {
	/**
	 * Draw the arrow pointing back at the trigger.
	 * @default true
	 */
	arrow?: boolean;
}

export const PopoverContent = React.forwardRef<
	HTMLDivElement,
	PopoverContentProps
>(function PopoverContent(
	{ className, children, sideOffset = 6, arrow = true, ...rest },
	ref,
) {
	return (
		<RadixPopover.Portal>
			<RadixPopover.Content
				ref={ref}
				sideOffset={sideOffset}
				className={cx("ds-panel", "ds-popover-content", className)}
				{...rest}
			>
				{children}
				{arrow ? <RadixPopover.Arrow className="ds-popper-arrow" /> : null}
			</RadixPopover.Content>
		</RadixPopover.Portal>
	);
});

/**
 * Optional title row across the top of a popover, divided from the content
 * below. Put a `PopoverClose` in it for a close button.
 */
export function PopoverHeader({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-popover-header", className)} {...rest} />;
}
