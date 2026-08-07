import * as RadixDialog from "@radix-ui/react-dialog";
import { Cross2Icon } from "@radix-ui/react-icons";
import React from "react";
import { cx } from "../../lib/cx";

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

export interface DialogContentProps
	extends React.ComponentPropsWithoutRef<typeof RadixDialog.Content> {
	/**
	 * Render the built-in "✕" close button in the corner. Turn off only when the
	 * dialog offers another way out — Escape and the overlay click still work.
	 * @default true
	 */
	showCloseButton?: boolean;
}

export const DialogContent = React.forwardRef<
	HTMLDivElement,
	DialogContentProps
>(function DialogContent(
	{ className, children, showCloseButton = true, ...rest },
	ref,
) {
	return (
		<RadixDialog.Portal>
			<RadixDialog.Overlay className="ds-overlay" />
			<RadixDialog.Content
				ref={ref}
				className={cx("ds-panel", "ds-dialog-content", className)}
				{...rest}
			>
				{children}
				{showCloseButton ? (
					<RadixDialog.Close className="ds-dialog-close" aria-label="Close">
						<Cross2Icon />
					</RadixDialog.Close>
				) : null}
			</RadixDialog.Content>
		</RadixDialog.Portal>
	);
});

export const DialogTitle = React.forwardRef<
	HTMLHeadingElement,
	React.ComponentPropsWithoutRef<typeof RadixDialog.Title>
>(function DialogTitle({ className, ...rest }, ref) {
	return (
		<RadixDialog.Title
			ref={ref}
			className={cx("ds-dialog-title", className)}
			{...rest}
		/>
	);
});

export const DialogDescription = React.forwardRef<
	HTMLParagraphElement,
	React.ComponentPropsWithoutRef<typeof RadixDialog.Description>
>(function DialogDescription({ className, ...rest }, ref) {
	return (
		<RadixDialog.Description
			ref={ref}
			className={cx("ds-dialog-description", className)}
			{...rest}
		/>
	);
});

export function DialogFooter({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-dialog-footer", className)} {...rest} />;
}
