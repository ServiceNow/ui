import * as RadixTooltip from "@radix-ui/react-tooltip";
import React from "react";
import { cx } from "../../lib/cx";

// Marks that a `TooltipProvider` is above. Kept on a global symbol so every
// import path (root, subpath, styled and unstyled builds) sees the same
// context, not its own bundled copy.
const PROVIDER_KEY = Symbol.for("@servicenow/ui-react/TooltipProviderPresent");
const contexts = globalThis as Record<symbol, React.Context<boolean>>;
if (!contexts[PROVIDER_KEY])
	contexts[PROVIDER_KEY] = React.createContext(false);
const ProviderPresent = contexts[PROVIDER_KEY];

/**
 * Shares timing (`delayDuration`, `skipDelayDuration`) across the tooltips
 * inside it. Optional: a `Tooltip` with no provider above it renders its own.
 */
export function TooltipProvider({
	children,
	...rest
}: RadixTooltip.TooltipProviderProps) {
	return (
		<RadixTooltip.Provider {...rest}>
			<ProviderPresent.Provider value={true}>
				{children}
			</ProviderPresent.Provider>
		</RadixTooltip.Provider>
	);
}

/**
 * Root. One per trigger and content pair. Uses the nearest
 * `TooltipProvider`, or renders a default one when there is none.
 */
export function Tooltip(props: RadixTooltip.TooltipProps) {
	const root = <RadixTooltip.Root {...props} />;
	return React.useContext(ProviderPresent) ? (
		root
	) : (
		<RadixTooltip.Provider>{root}</RadixTooltip.Provider>
	);
}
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
