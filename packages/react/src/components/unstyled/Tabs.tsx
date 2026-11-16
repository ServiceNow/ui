import * as RadixTabs from "@radix-ui/react-tabs";
import React from "react";
import { cx } from "../../lib/cx";

export const Tabs = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixTabs.Root>
>(function Tabs({ className, ...rest }, ref) {
	return (
		<RadixTabs.Root ref={ref} className={cx("ds-tabs", className)} {...rest} />
	);
});

/** Tab height scale: xs 24, sm 32, md 40, lg 48px. */
export type TabsSize = "xs" | "sm" | "md" | "lg";

export interface TabsListProps
	extends React.ComponentPropsWithoutRef<typeof RadixTabs.List> {
	/**
	 * Height/padding scale of the tabs in this list.
	 * @default "md"
	 */
	size?: TabsSize;
}

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
	function TabsList({ className, size = "md", ...rest }, ref) {
		return (
			<RadixTabs.List
				ref={ref}
				className={cx("ds-tabs-list", `ds-tabs-list--${size}`, className)}
				{...rest}
			/>
		);
	},
);

export const TabsTrigger = React.forwardRef<
	HTMLButtonElement,
	React.ComponentPropsWithoutRef<typeof RadixTabs.Trigger>
>(function TabsTrigger({ className, ...rest }, ref) {
	return (
		<RadixTabs.Trigger
			ref={ref}
			className={cx("ds-tabs-trigger", className)}
			{...rest}
		/>
	);
});

export const TabsContent = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixTabs.Content>
>(function TabsContent({ className, ...rest }, ref) {
	return (
		<RadixTabs.Content
			ref={ref}
			className={cx("ds-tabs-content", className)}
			{...rest}
		/>
	);
});
