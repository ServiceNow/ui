import type React from "react";
import { cx } from "../../lib/cx";

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
	width?: React.CSSProperties["width"];
	height?: React.CSSProperties["height"];
	radius?: React.CSSProperties["borderRadius"];
}

/** A placeholder bar for content that is still loading. Hidden from assistive tech. */
export function Skeleton({
	width,
	height,
	radius,
	className,
	style,
	...rest
}: SkeletonProps) {
	return (
		<span
			aria-hidden="true"
			className={cx("ds-skeleton", className)}
			style={{ width, height, borderRadius: radius, ...style }}
			{...rest}
		/>
	);
}
