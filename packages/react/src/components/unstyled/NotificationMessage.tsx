/**
 * A notification and the stack it sits in: one piece of server- or app-authored
 * text, colored and announced by its level, optionally closable.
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

import {
	Cross2Icon,
	CrossCircledIcon,
	ExclamationTriangleIcon,
	InfoCircledIcon,
} from "@radix-ui/react-icons";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cx } from "../../lib/cx";

/** How severe a notification is. Drives its color and how it's announced. */
export type NotificationLevel = "neutral" | "caution" | "negative";

const LEVEL_ICONS = {
	neutral: InfoCircledIcon,
	caution: ExclamationTriangleIcon,
	negative: CrossCircledIcon,
} satisfies Record<NotificationLevel, React.ComponentType>;

export interface NotificationMessageProps
	extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * Severity. Sets the color, the icon, and the ARIA role (`negative` renders
	 * `role="alert"`; `caution` and `neutral` render `role="status"`).
	 * @default "neutral"
	 */
	level?: NotificationLevel;
	/** A short title line above the message. */
	heading?: React.ReactNode;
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
	/**
	 * Milliseconds before `onDismiss` is called on its own, shown as a bar
	 * shrinking along the bottom edge. The countdown pauses while the pointer is
	 * over the message or focus is inside it. Ignored without `onDismiss`.
	 */
	autoDismiss?: number;
	/** A control rendered next to the close button, such as an Undo button. */
	action?: React.ReactNode;
}

/**
 * Calls `onDismiss` once `ms` of unpaused time has passed. Pausing keeps the
 * time already spent, so resuming finishes the countdown rather than restarting
 * it.
 */
function useAutoDismiss(
	ms: number | undefined,
	onDismiss: (() => void) | undefined,
	paused: boolean,
) {
	const onDismissRef = useRef(onDismiss);
	onDismissRef.current = onDismiss;
	const remaining = useRef(ms ?? 0);
	const active = !!ms && !!onDismiss;

	useEffect(() => {
		remaining.current = ms ?? 0;
	}, [ms]);

	useEffect(() => {
		if (!active || paused) return;
		const started = Date.now();
		const timer = setTimeout(() => onDismissRef.current?.(), remaining.current);
		return () => {
			clearTimeout(timer);
			remaining.current -= Date.now() - started;
		};
	}, [active, paused]);

	return active;
}

export function NotificationMessage({
	level = "neutral",
	heading,
	onDismiss,
	dismissLabel = "Dismiss message",
	detail,
	autoDismiss,
	action,
	className,
	children,
	onMouseEnter,
	onMouseLeave,
	onFocus,
	onBlur,
	...rest
}: NotificationMessageProps) {
	const LevelIcon = LEVEL_ICONS[level];
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const paused = hovered || focused;
	const timed = useAutoDismiss(autoDismiss, onDismiss, paused);
	return (
		<div
			className={cx("ds-notification", `ds-notification--${level}`, className)}
			// A negative outcome is the verdict on something the user is waiting
			// for, so it interrupts. Anything else waits for a gap in speech.
			role={level === "negative" ? "alert" : "status"}
			data-paused={timed && paused ? "" : undefined}
			onMouseEnter={(event) => {
				setHovered(true);
				onMouseEnter?.(event);
			}}
			onMouseLeave={(event) => {
				setHovered(false);
				onMouseLeave?.(event);
			}}
			onFocus={(event) => {
				setFocused(true);
				onFocus?.(event);
			}}
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget)) {
					setFocused(false);
				}
				onBlur?.(event);
			}}
			{...rest}
		>
			<LevelIcon className="ds-notification__icon" aria-hidden="true" />
			<div className="ds-notification__text">
				{heading && <span className="ds-notification__heading">{heading}</span>}
				{children}
				{detail && <span className="ds-notification__detail">{detail}</span>}
			</div>
			{action && <div className="ds-notification__action">{action}</div>}
			{onDismiss && (
				<button
					type="button"
					className="ds-notification__dismiss"
					aria-label={dismissLabel}
					onClick={onDismiss}
				>
					<Cross2Icon aria-hidden="true" />
				</button>
			)}
			{timed && (
				<span
					// Restart the bar when the duration changes.
					key={autoDismiss}
					className="ds-notification__timer"
					style={{ ["--_duration" as string]: `${autoDismiss}ms` }}
					aria-hidden="true"
				/>
			)}
		</div>
	);
}

/** Where a stack of notifications sits. */
export type NotificationPlacement = "inline" | "toast";

/** Which edge and side of the viewport a toast stack floats at. */
export type NotificationToastPosition =
	| "top-start"
	| "top"
	| "top-end"
	| "bottom-start"
	| "bottom"
	| "bottom-end";

export interface NotificationStackProps
	extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * `'inline'` stacks the notifications in flow. `'toast'` floats them at the
	 * edge of the viewport that `position` picks, portaled to `<body>` so nothing in the
	 * calling tree's overflow or transforms can clip them, and overlaps them so
	 * the ones behind show as a sliver beneath the front card.
	 *
	 * Either way, order the children oldest-first: a toast stack brings the last
	 * one to the front.
	 *
	 * @default "inline"
	 */
	placement?: NotificationPlacement;
	/**
	 * Where a `'toast'` stack floats in the viewport. Ignored when inline.
	 * @default "top"
	 */
	position?: NotificationToastPosition;
}

export function NotificationStack({
	placement = "inline",
	position = "top",
	className,
	children,
	...rest
}: NotificationStackProps) {
	const stack = (
		<div
			className={cx(
				"ds-notification-stack",
				`ds-notification-stack--${placement}`,
				placement === "toast" && `ds-notification-stack--${position}`,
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
