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
	 * Hide the arrow pointing back at the trigger.
	 */
	hideArrow?: boolean;
}

export const PopoverContent = React.forwardRef<
	HTMLDivElement,
	PopoverContentProps
>(function PopoverContent(
	{ className, children, sideOffset = 6, hideArrow = false, ...rest },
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
				{hideArrow ? null : <RadixPopover.Arrow className="ds-popper-arrow" />}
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

/**
 * Optional row of actions across the bottom of a popover, right-aligned and
 * wrapping, like `DialogFooter` and `CardFooter`.
 */
export function PopoverFooter({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-popover-footer", className)} {...rest} />;
}
