import * as RadixSeparator from "@radix-ui/react-separator";
import React from "react";
import { cx } from "../../lib/cx";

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
