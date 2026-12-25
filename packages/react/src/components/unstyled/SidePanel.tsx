import { Cross2Icon } from "@radix-ui/react-icons";
import type React from "react";
import { cx } from "../../lib/cx";

export function SidePanel({
	className,
	...rest
}: React.HTMLAttributes<HTMLElement>) {
	return <aside className={cx("ds-side-panel", className)} {...rest} />;
}

export function SidePanelHeader({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-side-panel__header", className)} {...rest} />;
}

export function SidePanelTitle({
	className,
	...rest
}: React.HTMLAttributes<HTMLHeadingElement>) {
	return <h2 className={cx("ds-side-panel__title", className)} {...rest} />;
}

export function SidePanelClose({
	className,
	children,
	"aria-label": ariaLabel = "Close",
	type = "button",
	...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
	return (
		<button
			type={type}
			aria-label={ariaLabel}
			className={cx("ds-side-panel__close", className)}
			{...rest}
		>
			{children ?? <Cross2Icon aria-hidden />}
		</button>
	);
}

export function SidePanelBody({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-side-panel__body", className)} {...rest} />;
}

export interface SidePanelEmptyProps
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
	/** Decorative icon above the title. */
	icon?: React.ReactNode;
	/** The message, such as "Select a desk to see its details". */
	title: React.ReactNode;
}

export function SidePanelEmpty({
	icon,
	title,
	children,
	className,
	...rest
}: SidePanelEmptyProps) {
	return (
		<div className={cx("ds-side-panel__empty", className)} {...rest}>
			{icon ? (
				<span className="ds-side-panel__empty-icon" aria-hidden>
					{icon}
				</span>
			) : null}
			<div className="ds-side-panel__empty-title">{title}</div>
			{children ? (
				<div className="ds-side-panel__empty-description">{children}</div>
			) : null}
		</div>
	);
}
