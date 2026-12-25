import React from "react";
import { cx } from "../../lib/cx";

/** `horizontal` puts each label beside its value; `stacked` puts it above. */
export type DescriptionListLayout = "horizontal" | "stacked";

export interface DescriptionListProps
	extends React.HTMLAttributes<HTMLDListElement> {
	/**
	 * Where each label sits relative to its value.
	 * @default "horizontal"
	 */
	layout?: DescriptionListLayout;
}

export function DescriptionList({
	layout = "horizontal",
	className,
	...rest
}: DescriptionListProps) {
	return (
		<dl
			className={cx(
				"ds-description-list",
				`ds-description-list--${layout}`,
				className,
			)}
			{...rest}
		/>
	);
}

export interface DescriptionListItemProps
	extends React.HTMLAttributes<HTMLDivElement> {
	/** The term, rendered in a `<dt>`. */
	label: React.ReactNode;
	/** The value, rendered in a `<dd>`. Empty renders as an em dash. */
	children?: React.ReactNode;
}

function isBlank(value: React.ReactNode) {
	return React.Children.toArray(value).every(
		(child) => typeof child === "string" && child.trim() === "",
	);
}

export function DescriptionListItem({
	label,
	children,
	className,
	...rest
}: DescriptionListItemProps) {
	return (
		<div className={cx("ds-description-list__item", className)} {...rest}>
			<dt className="ds-description-list__label">{label}</dt>
			<dd className="ds-description-list__value">
				{isBlank(children) ? "—" : children}
			</dd>
		</div>
	);
}
