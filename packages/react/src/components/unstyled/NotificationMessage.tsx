/**
 * A notification and the stack it sits in: one piece of server- or app-authored
 * text, coloured and announced by its level, optionally closable.
 *
 *     <NotificationStack placement="toast">
 *       {messages.map((m) => (
 *         <NotificationMessage key={m.id} level={m.level} onDismiss={() => close(m.id)}>
 *           {m.text}
 *         </NotificationMessage>
 *       ))}
 *     </NotificationStack>
 *
 * `<NowForm>` renders its business-rule and validation messages through these;
 * anything else that has to relay what the server said can do the same.
 */

import type React from "react";
import { createPortal } from "react-dom";
import { cx } from "../../lib/cx";

/** How severe a notification is. Drives its colour and how it's announced. */
export type NotificationLevel = "neutral" | "caution" | "negative";

export interface NotificationMessageProps
	extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * Severity.
	 * @default "neutral"
	 */
	level?: NotificationLevel;
	/**
	 * Called when the user closes it. Passing this is what renders the close
	 * button; actually removing the message is the caller's job, since the caller
	 * owns the list it came from.
	 */
	onDismiss?: () => void;
	/**
	 * Accessible name for the close button.
	 * @default "Dismiss message"
	 */
	dismissLabel?: string;
	/**
	 * Diagnostic text for the same notification, rendered as a quieter second
	 * line inside the card. Kept in here rather than as a message of its own so
	 * it can never be separated from what it explains.
	 */
	detail?: string;
}

export function NotificationMessage({
	level = "neutral",
	onDismiss,
	dismissLabel = "Dismiss message",
	detail,
	className,
	children,
	...rest
}: NotificationMessageProps) {
	return (
		<div
			className={cx("ds-notification", `ds-notification--${level}`, className)}
			// A negative outcome is the verdict on something the user is waiting
			// for, so it interrupts. Anything else waits for a gap in speech.
			role={level === "negative" ? "alert" : "status"}
			{...rest}
		>
			<div className="ds-notification__text">
				{children}
				{detail && <span className="ds-notification__detail">{detail}</span>}
			</div>
			{onDismiss && (
				<button
					type="button"
					className="ds-notification__dismiss"
					aria-label={dismissLabel}
					onClick={onDismiss}
				>
					×
				</button>
			)}
		</div>
	);
}

/** Where a stack of notifications sits. */
export type NotificationPlacement = "inline" | "toast";

export interface NotificationStackProps
	extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * `'inline'` stacks the notifications in flow. `'toast'` floats them at the
	 * top centre of the viewport — portaled to `<body>`, so nothing in the
	 * calling tree's overflow or transforms can clip them — and overlaps them so
	 * the ones behind show as a sliver beneath the front card.
	 *
	 * Either way, order the children oldest-first: a toast stack brings the last
	 * one to the front.
	 *
	 * @default "inline"
	 */
	placement?: NotificationPlacement;
}

export function NotificationStack({
	placement = "inline",
	className,
	children,
	...rest
}: NotificationStackProps) {
	const stack = (
		<div
			className={cx(
				"ds-notification-stack",
				`ds-notification-stack--${placement}`,
				className,
			)}
			{...rest}
		>
			{children}
		</div>
	);
	// Rendered in place during SSR: there's no `<body>` to portal into, and
	// React's server renderer doesn't render portals at all.
	if (placement !== "toast" || typeof document === "undefined") return stack;
	return createPortal(stack, document.body);
}
