import { ChevronDownIcon } from "@radix-ui/react-icons";
import * as RadixNav from "@radix-ui/react-navigation-menu";
import React from "react";
import { cx } from "../../lib/cx";

export const NavigationMenu = React.forwardRef<
	HTMLElement,
	React.ComponentPropsWithoutRef<typeof RadixNav.Root>
>(function NavigationMenu({ className, ...rest }, ref) {
	return (
		<RadixNav.Root
			ref={ref}
			className={cx("ds-nav-root", className)}
			{...rest}
		/>
	);
});

export const NavigationMenuList = React.forwardRef<
	HTMLUListElement,
	React.ComponentPropsWithoutRef<typeof RadixNav.List>
>(function NavigationMenuList({ className, ...rest }, ref) {
	return (
		<RadixNav.List
			ref={ref}
			className={cx("ds-nav-list", className)}
			{...rest}
		/>
	);
});

export const NavigationMenuItem = RadixNav.Item;

export const NavigationMenuTrigger = React.forwardRef<
	HTMLButtonElement,
	React.ComponentPropsWithoutRef<typeof RadixNav.Trigger>
>(function NavigationMenuTrigger({ className, children, ...rest }, ref) {
	return (
		<RadixNav.Trigger
			ref={ref}
			className={cx("ds-nav-trigger", className)}
			{...rest}
		>
			{children}
			<ChevronDownIcon className="ds-nav-trigger__caret" aria-hidden />
		</RadixNav.Trigger>
	);
});

export const NavigationMenuLink = React.forwardRef<
	HTMLAnchorElement,
	React.ComponentPropsWithoutRef<typeof RadixNav.Link>
>(function NavigationMenuLink({ className, ...rest }, ref) {
	return (
		<RadixNav.Link
			ref={ref}
			className={cx("ds-nav-link", className)}
			{...rest}
		/>
	);
});

export const NavigationMenuContent = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixNav.Content>
>(function NavigationMenuContent({ className, ...rest }, ref) {
	return (
		<RadixNav.Content
			ref={ref}
			className={cx("ds-nav-content", className)}
			{...rest}
		/>
	);
});

export const NavigationMenuViewport = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixNav.Viewport>
>(function NavigationMenuViewport({ className, ...rest }, ref) {
	return (
		<RadixNav.Viewport
			ref={ref}
			className={cx("ds-nav-viewport", className)}
			{...rest}
		/>
	);
});
