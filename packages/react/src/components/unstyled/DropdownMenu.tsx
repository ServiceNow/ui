import * as RadixDropdown from "@radix-ui/react-dropdown-menu";
import {
	CheckIcon,
	ChevronRightIcon,
	DotFilledIcon,
} from "@radix-ui/react-icons";
import React from "react";
import { cx } from "../../lib/cx";

export const DropdownMenu = RadixDropdown.Root;
export const DropdownMenuTrigger = RadixDropdown.Trigger;
export const DropdownMenuGroup = RadixDropdown.Group;
export const DropdownMenuSub = RadixDropdown.Sub;
export const DropdownMenuRadioGroup = RadixDropdown.RadioGroup;

/**
 * The menu surface, portaled to `<body>` so it can't be clipped by an
 * `overflow: hidden` ancestor. Defaults `sideOffset` to `6`.
 */
export interface DropdownMenuContentProps
	extends React.ComponentPropsWithoutRef<typeof RadixDropdown.Content> {}

export const DropdownMenuContent = React.forwardRef<
	HTMLDivElement,
	DropdownMenuContentProps
>(function DropdownMenuContent({ className, sideOffset = 6, ...rest }, ref) {
	return (
		<RadixDropdown.Portal>
			<RadixDropdown.Content
				ref={ref}
				sideOffset={sideOffset}
				className={cx("ds-panel", "ds-menu-content", className)}
				{...rest}
			/>
		</RadixDropdown.Portal>
	);
});

export interface DropdownMenuItemProps
	extends React.ComponentPropsWithoutRef<typeof RadixDropdown.Item> {
	/**
	 * Keyboard hint shown right-aligned in the row (e.g. `⌘K`). Display only —
	 * binding the key is up to you.
	 */
	shortcut?: React.ReactNode;
	/**
	 * `"danger"` styles the row as destructive.
	 * @default "default"
	 */
	variant?: "default" | "danger";
}

export const DropdownMenuItem = React.forwardRef<
	HTMLDivElement,
	DropdownMenuItemProps
>(function DropdownMenuItem(
	{ className, children, shortcut, variant = "default", ...rest },
	ref,
) {
	return (
		<RadixDropdown.Item
			ref={ref}
			className={cx("ds-menu-item", className)}
			data-variant={variant === "danger" ? "danger" : undefined}
			{...rest}
		>
			{children}
			{shortcut ? (
				<span className="ds-menu-item__shortcut">{shortcut}</span>
			) : null}
		</RadixDropdown.Item>
	);
});

/** A menu row with a checkmark indicator. Controlled via `checked`/`onCheckedChange`. */
export interface DropdownMenuCheckboxItemProps
	extends React.ComponentPropsWithoutRef<typeof RadixDropdown.CheckboxItem> {}

export const DropdownMenuCheckboxItem = React.forwardRef<
	HTMLDivElement,
	DropdownMenuCheckboxItemProps
>(function DropdownMenuCheckboxItem({ className, children, ...rest }, ref) {
	return (
		<RadixDropdown.CheckboxItem
			ref={ref}
			className={cx("ds-menu-checkbox-item", className)}
			{...rest}
		>
			<RadixDropdown.ItemIndicator className="ds-menu-item__indicator">
				<CheckIcon width={12} height={12} />
			</RadixDropdown.ItemIndicator>
			{children}
		</RadixDropdown.CheckboxItem>
	);
});

/**
 * A menu row with a dot indicator, for one-of-many choices. Must be nested in a
 * `DropdownMenuRadioGroup`, which owns the selected `value`.
 */
export interface DropdownMenuRadioItemProps
	extends React.ComponentPropsWithoutRef<typeof RadixDropdown.RadioItem> {}

export const DropdownMenuRadioItem = React.forwardRef<
	HTMLDivElement,
	DropdownMenuRadioItemProps
>(function DropdownMenuRadioItem({ className, children, ...rest }, ref) {
	return (
		<RadixDropdown.RadioItem
			ref={ref}
			className={cx("ds-menu-radio-item", className)}
			{...rest}
		>
			<RadixDropdown.ItemIndicator className="ds-menu-item__indicator">
				<DotFilledIcon />
			</RadixDropdown.ItemIndicator>
			{children}
		</RadixDropdown.RadioItem>
	);
});

export const DropdownMenuLabel = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixDropdown.Label>
>(function DropdownMenuLabel({ className, ...rest }, ref) {
	return (
		<RadixDropdown.Label
			ref={ref}
			className={cx("ds-menu-label", className)}
			{...rest}
		/>
	);
});

export const DropdownMenuSeparator = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixDropdown.Separator>
>(function DropdownMenuSeparator({ className, ...rest }, ref) {
	return (
		<RadixDropdown.Separator
			ref={ref}
			className={cx("ds-menu-separator", className)}
			{...rest}
		/>
	);
});

export const DropdownMenuSubTrigger = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixDropdown.SubTrigger>
>(function DropdownMenuSubTrigger({ className, children, ...rest }, ref) {
	return (
		<RadixDropdown.SubTrigger
			ref={ref}
			className={cx("ds-menu-subtrigger", className)}
			{...rest}
		>
			{children}
			<ChevronRightIcon className="ds-menu-subtrigger__chevron" />
		</RadixDropdown.SubTrigger>
	);
});

export const DropdownMenuSubContent = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixDropdown.SubContent>
>(function DropdownMenuSubContent({ className, sideOffset = 6, ...rest }, ref) {
	return (
		<RadixDropdown.Portal>
			<RadixDropdown.SubContent
				ref={ref}
				sideOffset={sideOffset}
				className={cx("ds-panel", "ds-menu-content", className)}
				{...rest}
			/>
		</RadixDropdown.Portal>
	);
});
