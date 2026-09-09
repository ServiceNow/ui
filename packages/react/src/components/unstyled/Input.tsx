import React from "react";
import { cx } from "../../lib/cx";

export interface InputProps
	extends React.InputHTMLAttributes<HTMLInputElement> {
	/**
	 * Mark the field as failing validation — sets `aria-invalid` and the error
	 * styling. Pair with a visible message (see {@link Field}'s `error`).
	 * @default false
	 */
	invalid?: boolean;
	/** Icon or short text pinned inside the field's leading edge. */
	startIcon?: React.ReactNode;
	/** Icon or short text pinned inside the field's trailing edge. */
	endIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
	function Input(
		{ className, invalid, startIcon, endIcon, style, ...rest },
		ref,
	) {
		const input = (
			<input
				ref={ref}
				className={cx("ds-input", className)}
				aria-invalid={invalid || undefined}
				style={style}
				{...rest}
			/>
		);

		if (!startIcon && !endIcon) return input;

		return (
			<span
				className="ds-input-wrap"
				style={{
					["--_pad-left" as string]: startIcon ? "28px" : undefined,
					["--_pad-right" as string]: endIcon ? "28px" : undefined,
				}}
			>
				{startIcon ? (
					<span className="ds-input-wrap__affix ds-input-wrap__affix--leading">
						{startIcon}
					</span>
				) : null}
				{input}
				{endIcon ? (
					<span className="ds-input-wrap__affix ds-input-wrap__affix--trailing">
						{endIcon}
					</span>
				) : null}
			</span>
		);
	},
);

/** Label / hint / error scaffolding around a single form control. */
export interface FieldProps {
	/** Label text, rendered above the control. */
	label?: React.ReactNode;
	/** Help text below the control. Hidden while `error` is set. */
	hint?: React.ReactNode;
	/** Validation message below the control. Takes precedence over `hint`. */
	error?: React.ReactNode;
	/** `id` of the control the label points at. */
	htmlFor?: string;
	/** The control itself. */
	children: React.ReactNode;
	className?: string;
}

export function Field({
	label,
	hint,
	error,
	htmlFor,
	children,
	className,
}: FieldProps) {
	return (
		<div className={cx("ds-field", className)}>
			{label ? (
				<label className="ds-field__label" htmlFor={htmlFor}>
					{label}
				</label>
			) : null}
			{children}
			{error ? <span className="ds-field__error">{error}</span> : null}
			{!error && hint ? <span className="ds-field__hint">{hint}</span> : null}
		</div>
	);
}
