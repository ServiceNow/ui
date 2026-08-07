import * as RadixSeparator from "@radix-ui/react-separator";
import React from "react";
import { cx } from "../../lib/cx";

/**
 * A rule between groups of content. Set `orientation="vertical"` for a
 * divider inside a row, and `decorative` when it carries no semantic meaning
 * (so it's hidden from assistive technology).
 */
export interface SeparatorProps
	extends React.ComponentPropsWithoutRef<typeof RadixSeparator.Root> {}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
	function Separator({ className, ...rest }, ref) {
		return (
			<RadixSeparator.Root
				ref={ref}
				className={cx("ds-separator", className)}
				{...rest}
			/>
		);
	},
);
