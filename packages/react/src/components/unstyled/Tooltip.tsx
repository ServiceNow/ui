import * as RadixTooltip from "@radix-ui/react-tooltip";
import React from "react";
import { cx } from "../../lib/cx";

export const TooltipProvider = RadixTooltip.Provider;
export const Tooltip = RadixTooltip.Root;
export const TooltipTrigger = RadixTooltip.Trigger;

export interface TooltipContentProps
	extends React.ComponentPropsWithoutRef<typeof RadixTooltip.Content> {
	/**
	 * Hide the arrow pointing back at the trigger.
	 */
	hideArrow?: boolean;
}

export const TooltipContent = React.forwardRef<
	HTMLDivElement,
	TooltipContentProps
>(function TooltipContent(
	{ className, children, sideOffset = 6, hideArrow = false, ...rest },
	ref,
) {
	return (
		<RadixTooltip.Portal>
			<RadixTooltip.Content
				ref={ref}
				sideOffset={sideOffset}
				className={cx("ds-panel", "ds-tooltip-content", className)}
				{...rest}
			>
				{children}
				{hideArrow ? null : <RadixTooltip.Arrow className="ds-tooltip-arrow" />}
			</RadixTooltip.Content>
		</RadixTooltip.Portal>
	);
});
