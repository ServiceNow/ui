import type React from "react";
import { cx } from "../../lib/cx";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * Lift the card with a drop shadow instead of a flat border — use to float
	 * it above a busy background, not to rank cards against each other.
	 * @default false
	 */
	raised?: boolean;
}

export function Card({ raised, className, ...rest }: CardProps) {
	return (
		<div
			className={cx("ds-card", raised && "ds-card--raised", className)}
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
