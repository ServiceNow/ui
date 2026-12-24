import * as RadixAlertDialog from "@radix-ui/react-alert-dialog";
import React from "react";
import { cx } from "../../lib/cx";
import { useFocusReturnToOpener } from "../../lib/useFocusReturnToOpener";

export const AlertDialog = RadixAlertDialog.Root;
export const AlertDialogTrigger = RadixAlertDialog.Trigger;
export const AlertDialogAction = RadixAlertDialog.Action;
export const AlertDialogCancel = RadixAlertDialog.Cancel;

/**
 * The dialog panel, portaled over a modal overlay. Unlike {@link DialogContent}
 * it has no close button and ignores clicks on the overlay. The user picks
 * `AlertDialogAction` or `AlertDialogCancel`, or presses Escape. Initial focus
 * goes to `AlertDialogCancel` when one is rendered.
 */
export interface AlertDialogContentProps
	extends React.ComponentPropsWithoutRef<typeof RadixAlertDialog.Content> {}

export const AlertDialogContent = React.forwardRef<
	HTMLDivElement,
	AlertDialogContentProps
>(function AlertDialogContent(
	{ className, children, onOpenAutoFocus, onCloseAutoFocus, ...rest },
	ref,
) {
	const { autoFocusHandlers } = useFocusReturnToOpener({
		onOpenAutoFocus,
		onCloseAutoFocus,
	});
	return (
		<RadixAlertDialog.Portal>
			<RadixAlertDialog.Overlay className="ds-overlay" />
			<RadixAlertDialog.Content
				ref={ref}
				className={cx("ds-panel", "ds-dialog-content", className)}
				{...rest}
				{...autoFocusHandlers}
			>
				{children}
			</RadixAlertDialog.Content>
		</RadixAlertDialog.Portal>
	);
});

export const AlertDialogTitle = React.forwardRef<
	HTMLHeadingElement,
	React.ComponentPropsWithoutRef<typeof RadixAlertDialog.Title>
>(function AlertDialogTitle({ className, ...rest }, ref) {
	return (
		<RadixAlertDialog.Title
			ref={ref}
			className={cx("ds-dialog-title", className)}
			{...rest}
		/>
	);
});

export const AlertDialogDescription = React.forwardRef<
	HTMLParagraphElement,
	React.ComponentPropsWithoutRef<typeof RadixAlertDialog.Description>
>(function AlertDialogDescription({ className, ...rest }, ref) {
	return (
		<RadixAlertDialog.Description
			ref={ref}
			className={cx("ds-dialog-description", className)}
			{...rest}
		/>
	);
});

/**
 * Top section of a sectioned dialog: holds the title and description. Use it
 * with `AlertDialogBody` so the header and footer stay put while the body scrolls.
 */
export function AlertDialogHeader({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-dialog-header", className)} {...rest} />;
}

/** Scrolling middle section of a sectioned dialog. */
export function AlertDialogBody({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-dialog-body", className)} {...rest} />;
}

export function AlertDialogFooter({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-dialog-footer", className)} {...rest} />;
}
