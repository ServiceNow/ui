import React from "react";
import { SpinnerIcon } from "../../icons/unstyled/SpinnerIcon";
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

/** Props accepted by every button. */
export interface ButtonCommonProps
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
	 * Show a spinner over the content and ignore clicks while async work runs.
	 * @default false
	 */
	loading?: boolean;
}

/** A button with a text label, and optionally an icon on either side. */
export type ButtonLabelProps = ButtonCommonProps & {
	/**
	 * Set `true` for a square icon button; see `ButtonIconOnlyProps`.
	 * @default false
	 */
	iconOnly?: false;
	/** Icon rendered before the label. */
	startIcon?: React.ReactNode;
	/** Icon rendered after the label. */
	endIcon?: React.ReactNode;
};

/**
 * A square button with an icon as `children` and no visible label, so
 * `aria-label` is required. It has no `startIcon` or `endIcon`.
 */
export type ButtonIconOnlyProps = ButtonCommonProps & {
	/** Render as a square icon button: equal padding, no text gap. */
	iconOnly: true;
	/** The button's accessible name, since it has no visible label. */
	"aria-label": string;
	startIcon?: never;
	endIcon?: never;
};

/**
 * A labelled button, or with `iconOnly` a square icon button that needs an
 * `aria-label`. The two can't mix.
 */
export type ButtonProps = ButtonLabelProps | ButtonIconOnlyProps;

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
			loading = false,
			onClick,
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
					loading && "ds-button--loading",
					className,
				)}
				{...rest}
				{...(loading && { "aria-busy": true, "aria-disabled": true })}
				onClick={(event) => {
					if (loading) {
						event.preventDefault();
						return;
					}
					onClick?.(event);
				}}
			>
				{startIcon ? (
					<span className="ds-button__icon">{startIcon}</span>
				) : null}
				{children}
				{endIcon ? <span className="ds-button__icon">{endIcon}</span> : null}
				{loading ? (
					<SpinnerIcon className="ds-button__spinner" aria-hidden="true" />
				) : null}
			</button>
		);
	},
);
