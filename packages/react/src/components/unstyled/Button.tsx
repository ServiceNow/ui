import React from "react";
import { cx } from "../../lib/cx";

/**
 * Visual emphasis of a button. One `primary` per view; `negative` for
 * destructive actions; `bare` for chrome that shouldn't compete with content.
 */
export type ButtonVariant =
	| "primary"
	| "secondary"
	| "tertiary"
	| "negative"
	| "bare";

/** Button height/padding scale. */
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface ButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	/**
	 * Visual emphasis.
	 * @default "primary"
	 */
	variant?: ButtonVariant;
	/**
	 * Height/padding scale.
	 * @default "md"
	 */
	size?: ButtonSize;
	/**
	 * Render as a square icon button — equal padding, no text gap. Pass a single
	 * icon as `children` and set an `aria-label`.
	 * @default false
	 */
	iconOnly?: boolean;
	/** Icon rendered before the label. */
	startIcon?: React.ReactNode;
	/** Icon rendered after the label. */
	endIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	function Button(
		{
			variant = "primary",
			size = "md",
			iconOnly = false,
			startIcon,
			endIcon,
			className,
			children,
			type = "button",
			...rest
		},
		ref,
	) {
		return (
			<button
				ref={ref}
				type={type}
				className={cx(
					"ds-button",
					`ds-button--${variant}`,
					`ds-button--${size}`,
					iconOnly && "ds-button--icon",
					className,
				)}
				{...rest}
			>
				{startIcon ? (
					<span className="ds-button__icon">{startIcon}</span>
				) : null}
				{children}
				{endIcon ? <span className="ds-button__icon">{endIcon}</span> : null}
			</button>
		);
	},
);
