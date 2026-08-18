import * as RadixScrollArea from "@radix-ui/react-scroll-area";
import React from "react";
import { cx } from "../../lib/cx";

export interface ScrollAreaProps
	extends React.ComponentPropsWithoutRef<typeof RadixScrollArea.Root> {
	/** Extra class on the inner scrolling viewport, not the outer root. */
	viewportClassName?: string;
	/**
	 * Styles on the root. Give it a bounded `height`/`maxHeight` — without one
	 * there is nothing to scroll.
	 */
	style?: React.CSSProperties;
}

export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(
	function ScrollArea(
		{ className, viewportClassName, children, style, ...rest },
		ref,
	) {
		return (
			<RadixScrollArea.Root
				ref={ref}
				className={cx("ds-scroll-root", className)}
				style={style}
				{...rest}
			>
				<RadixScrollArea.Viewport
					className={cx("ds-scroll-viewport", viewportClassName)}
				>
					{children}
				</RadixScrollArea.Viewport>
				<RadixScrollArea.Scrollbar
					className="ds-scrollbar"
					orientation="vertical"
				>
					<RadixScrollArea.Thumb className="ds-scrollbar__thumb" />
				</RadixScrollArea.Scrollbar>
				<RadixScrollArea.Scrollbar
					className="ds-scrollbar"
					orientation="horizontal"
				>
					<RadixScrollArea.Thumb className="ds-scrollbar__thumb" />
				</RadixScrollArea.Scrollbar>
				<RadixScrollArea.Corner className="ds-scroll-corner" />
			</RadixScrollArea.Root>
		);
	},
);
