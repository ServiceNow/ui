import * as RadixDialog from "@radix-ui/react-dialog";
import { Cross2Icon } from "@radix-ui/react-icons";
import React from "react";
import { cx } from "../../lib/cx";

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

/** Dialog width: sm 300px, md 512px, lg 800px, xl 1140px. */
export type DialogSize = "sm" | "md" | "lg" | "xl";

/** Where the dialog sits: centered, or a full-height sheet at the inline end. */
export type DialogPlacement = "center" | "end";

export interface DialogContentProps
	extends React.ComponentPropsWithoutRef<typeof RadixDialog.Content> {
	/**
	 * Hide the built-in "✕" close button in the corner. Set only when the
	 * dialog offers another way out. Escape and the overlay click still close it.
	 * @default false
	 */
	hideCloseButton?: boolean;
	/**
	 * Width. Never wider than the viewport less a 16px gutter on each side.
	 * @default "md"
	 */
	size?: DialogSize;
	/**
	 * `"end"` docks the dialog as a full-height side sheet at the inline end
	 * (right in LTR, left in RTL); `size` sets its width.
	 * @default "center"
	 */
	placement?: DialogPlacement;
}

type SetHasDescription = (hasDescription: boolean) => void;

// A global symbol, because each build entry bundles its own copy of this module.
const PRESENCE_KEY = Symbol.for(
	"@servicenow/ui-react/DialogDescriptionPresence",
);
const contexts = globalThis as Record<
	symbol,
	React.Context<SetHasDescription | null>
>;
if (!contexts[PRESENCE_KEY])
	contexts[PRESENCE_KEY] = React.createContext<SetHasDescription | null>(null);
const DescriptionPresenceContext = contexts[PRESENCE_KEY];

export const DialogContent = React.forwardRef<
	HTMLDivElement,
	DialogContentProps
>(function DialogContent(
	{
		className,
		children,
		hideCloseButton = false,
		size = "md",
		placement = "center",
		...rest
	},
	ref,
) {
	const [hasDescription, setHasDescription] = React.useState(false);
	const describedBy = hasDescription ? {} : { "aria-describedby": undefined };
	return (
		<RadixDialog.Portal>
			<RadixDialog.Overlay className="ds-overlay" />
			<RadixDialog.Content
				ref={ref}
				className={cx(
					"ds-panel",
					"ds-dialog-content",
					`ds-dialog-content--${size}`,
					placement === "end" && "ds-dialog-content--end",
					className,
				)}
				{...describedBy}
				{...rest}
			>
				<DescriptionPresenceContext.Provider value={setHasDescription}>
					{children}
				</DescriptionPresenceContext.Provider>
				{!hideCloseButton ? (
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
	const setHasDescription = React.useContext(DescriptionPresenceContext);
	React.useLayoutEffect(() => {
		setHasDescription?.(true);
		return () => setHasDescription?.(false);
	}, [setHasDescription]);
	return (
		<RadixDialog.Description
			ref={ref}
			className={cx("ds-dialog-description", className)}
			{...rest}
		/>
	);
});

/**
 * Top section of a sectioned dialog: holds the title and description. Use it
 * with `DialogBody` so the header and footer stay put while the body scrolls.
 */
export function DialogHeader({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-dialog-header", className)} {...rest} />;
}

/** Scrolling middle section of a sectioned dialog. */
export function DialogBody({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-dialog-body", className)} {...rest} />;
}

export function DialogFooter({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-dialog-footer", className)} {...rest} />;
}
