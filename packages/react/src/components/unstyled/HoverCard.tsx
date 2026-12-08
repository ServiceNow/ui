import * as RadixHoverCard from "@radix-ui/react-hover-card";
import React from "react";
import { cx } from "../../lib/cx";

export const HoverCard = RadixHoverCard.Root;
export const HoverCardTrigger = RadixHoverCard.Trigger;

export interface HoverCardContentProps
	extends React.ComponentPropsWithoutRef<typeof RadixHoverCard.Content> {
	/**
	 * Hide the arrow pointing back at the trigger.
	 */
	hideArrow?: boolean;
}

export const HoverCardContent = React.forwardRef<
	HTMLDivElement,
	HoverCardContentProps
>(function HoverCardContent(
	{ className, children, sideOffset = 6, hideArrow = false, ...rest },
	ref,
) {
	return (
		<RadixHoverCard.Portal>
			<RadixHoverCard.Content
				ref={ref}
				sideOffset={sideOffset}
				className={cx("ds-panel", "ds-hovercard-content", className)}
				{...rest}
			>
				{children}
				{hideArrow ? null : (
					<RadixHoverCard.Arrow className="ds-popper-arrow" />
				)}
			</RadixHoverCard.Content>
		</RadixHoverCard.Portal>
	);
});
