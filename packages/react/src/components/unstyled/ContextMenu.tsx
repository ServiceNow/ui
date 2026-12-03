import * as RadixContext from "@radix-ui/react-context-menu";
import {
	CheckIcon,
	ChevronRightIcon,
	DotFilledIcon,
} from "@radix-ui/react-icons";
import React from "react";
import { cx } from "../../lib/cx";

export const ContextMenu = RadixContext.Root;
export const ContextMenuTrigger = RadixContext.Trigger;
export const ContextMenuGroup = RadixContext.Group;
export const ContextMenuSub = RadixContext.Sub;
export const ContextMenuRadioGroup = RadixContext.RadioGroup;

/**
 * The menu surface, portaled to `<body>`. Radix fixes its placement to
 * `side="right"`, `sideOffset={2}` and `align="start"` at the pointer. Its
 * props type omits all three, so TypeScript rejects them.
 */
export const ContextMenuContent = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixContext.Content>
>(function ContextMenuContent({ className, ...rest }, ref) {
	return (
		<RadixContext.Portal>
			<RadixContext.Content
				ref={ref}
				className={cx("ds-panel", "ds-menu-content", className)}
				{...rest}
			/>
		</RadixContext.Portal>
	);
});

export interface ContextMenuItemProps
	extends React.ComponentPropsWithoutRef<typeof RadixContext.Item> {
	/**
	 * Keyboard hint shown right-aligned in the row (e.g. `⌘C`). Display only.
	 * Binding the key is up to you.
	 */
	shortcut?: React.ReactNode;
	/**
	 * `"negative"` styles the row as destructive.
	 * @default "bare"
	 */
	variant?: "bare" | "negative";
}

export const ContextMenuItem = React.forwardRef<
	HTMLDivElement,
	ContextMenuItemProps
>(function ContextMenuItem(
	{ className, children, shortcut, variant = "bare", ...rest },
	ref,
) {
	return (
		<RadixContext.Item
			ref={ref}
			className={cx("ds-menu-item", className)}
			data-variant={variant === "negative" ? "negative" : undefined}
			{...rest}
		>
			{children}
			{shortcut ? (
				<span className="ds-menu-item__shortcut">{shortcut}</span>
			) : null}
		</RadixContext.Item>
	);
});

export const ContextMenuCheckboxItem = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixContext.CheckboxItem>
>(function ContextMenuCheckboxItem({ className, children, ...rest }, ref) {
	return (
		<RadixContext.CheckboxItem
			ref={ref}
			className={cx("ds-menu-checkbox-item", className)}
			{...rest}
		>
			<RadixContext.ItemIndicator className="ds-menu-item__indicator">
				<CheckIcon width={12} height={12} />
			</RadixContext.ItemIndicator>
			{children}
		</RadixContext.CheckboxItem>
	);
});

export const ContextMenuRadioItem = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixContext.RadioItem>
>(function ContextMenuRadioItem({ className, children, ...rest }, ref) {
	return (
		<RadixContext.RadioItem
			ref={ref}
			className={cx("ds-menu-radio-item", className)}
			{...rest}
		>
			<RadixContext.ItemIndicator className="ds-menu-item__indicator">
				<DotFilledIcon />
			</RadixContext.ItemIndicator>
			{children}
		</RadixContext.RadioItem>
	);
});

export const ContextMenuLabel = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixContext.Label>
>(function ContextMenuLabel({ className, ...rest }, ref) {
	return (
		<RadixContext.Label
			ref={ref}
			className={cx("ds-menu-label", className)}
			{...rest}
		/>
	);
});

export const ContextMenuSeparator = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixContext.Separator>
>(function ContextMenuSeparator({ className, ...rest }, ref) {
	return (
		<RadixContext.Separator
			ref={ref}
			className={cx("ds-menu-separator", className)}
			{...rest}
		/>
	);
});

export const ContextMenuSubTrigger = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixContext.SubTrigger>
>(function ContextMenuSubTrigger({ className, children, ...rest }, ref) {
	return (
		<RadixContext.SubTrigger
			ref={ref}
			className={cx("ds-menu-subtrigger", className)}
			{...rest}
		>
			{children}
			<ChevronRightIcon className="ds-menu-subtrigger__chevron" />
		</RadixContext.SubTrigger>
	);
});

export const ContextMenuSubContent = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixContext.SubContent>
>(function ContextMenuSubContent({ className, ...rest }, ref) {
	return (
		<RadixContext.Portal>
			<RadixContext.SubContent
				ref={ref}
				className={cx("ds-panel", "ds-menu-content", className)}
				{...rest}
			/>
		</RadixContext.Portal>
	);
});
