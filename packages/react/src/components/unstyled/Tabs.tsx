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

export const TabsList = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixTabs.List>
>(function TabsList({ className, ...rest }, ref) {
	return (
		<RadixTabs.List
			ref={ref}
			className={cx("ds-tabs-list", className)}
			{...rest}
		/>
	);
});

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
