import type React from "react";
import { cx } from "../../lib/cx";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * Lift the card with a larger drop shadow. The border stays. Use it to
	 * float the card above a busy background, not to rank cards against each
	 * other.
	 * @default false
	 */
	raised?: boolean;
	/**
	 * Style the card as clickable: pointer, hover lift and focus ring. This is
	 * styling only. Pass `onClick` plus, for a non-link card, `role="button"`,
	 * `tabIndex={0}` and an Enter/Space handler.
	 * @default false
	 */
	interactive?: boolean;
}

export function Card({ raised, interactive, className, ...rest }: CardProps) {
	return (
		<div
			className={cx(
				"ds-card",
				raised && "ds-card--raised",
				interactive && "ds-card--interactive",
				className,
			)}
			{...rest}
		/>
	);
}

export function CardHeader({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-card__header", className)} {...rest} />;
}

export function CardTitle({
	className,
	...rest
}: React.HTMLAttributes<HTMLHeadingElement>) {
	return <h3 className={cx("ds-card__title", className)} {...rest} />;
}

export function CardSubtitle({
	className,
	...rest
}: React.HTMLAttributes<HTMLParagraphElement>) {
	return <p className={cx("ds-card__subtitle", className)} {...rest} />;
}

export function CardBody({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-card__body", className)} {...rest} />;
}

export function CardFooter({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-card__footer", className)} {...rest} />;
}
