import React from "react";
import { cx } from "../../lib/cx";

/**
 * Visual emphasis of a button. One `primary` per view; `danger` for
 * destructive actions; `ghost` for chrome that shouldn't compete with content.
 */
export type ButtonVariant =
	| "primary"
	| "secondary"
	| "tertiary"
	| "danger"
	| "ghost";

/** Button height/padding scale. */
export type ButtonSize = "sm" | "md" | "lg";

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
	leadingIcon?: React.ReactNode;
	/** Icon rendered after the label. */
	trailingIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	function Button(
		{
			variant = "primary",
			size = "md",
			iconOnly = false,
			leadingIcon,
			trailingIcon,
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
				{leadingIcon ? (
					<span className="ds-button__icon">{leadingIcon}</span>
				) : null}
				{children}
				{trailingIcon ? (
					<span className="ds-button__icon">{trailingIcon}</span>
				) : null}
			</button>
		);
	},
);
