import { ExclamationTriangleIcon } from "@radix-ui/react-icons";
import React from "react";
import { cx } from "../../lib/cx";
import { FieldA11yContext, useFieldA11y } from "./FieldWrapper";

/** Field height scale: xs 24, sm 32, md 40, lg 48px. */
export type InputSize = "xs" | "sm" | "md" | "lg";

/**
 * The native numeric `size` attribute (width in characters) is replaced by
 * the height scale; set a width with CSS instead.
 */
export interface InputProps
	extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
	/**
	 * Height/padding scale.
	 * @default "md"
	 */
	size?: InputSize;
	/**
	 * Mark the field as failing validation — sets `aria-invalid` and the error
	 * styling. Pair with a visible message (see {@link Field}'s `error`).
	 * Inside a `<NowForm>` field this defaults to whether that field has
	 * errors, so most widgets never need to pass it.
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
		{
			className,
			size = "md",
			invalid,
			startIcon,
			endIcon,
			style,
			id,
			"aria-describedby": describedBy,
			...rest
		},
		ref,
	) {
		const fieldA11y = useFieldA11y();
		const input = (
			<input
				ref={ref}
				id={id ?? fieldA11y?.id}
				className={cx("ds-input", `ds-input--${size}`, className)}
				aria-invalid={(invalid ?? fieldA11y?.invalid) || undefined}
				aria-describedby={describedBy ?? fieldA11y?.describedBy}
				style={style}
				{...rest}
			/>
		);

		if (!startIcon && !endIcon) return input;

		return (
			<span
				className={cx(
					"ds-input-wrap",
					!!startIcon && "ds-input-wrap--leading",
					!!endIcon && "ds-input-wrap--trailing",
				)}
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

/**
 * Label / hint / error scaffolding around a single, hand-built form control.
 * It publishes the label, hint and error ids through `FieldA11yContext`, so
 * `Input`, `Textarea`, `Select`, `Typeahead`, `RadioGroup` and `ToggleGroup`
 * wire their own name and description. For a schema-driven field inside
 * `<NowForm>`, widgets use {@link FieldWrapper} instead: it derives its `ctx`
 * from the form's own field data. NowForm publishes the id/describedby wiring
 * via context, so `Input`/`Textarea`/`Select`/`Typeahead` pick it up on their own.
 */
export interface FieldProps {
	/** Label text, rendered above the control. */
	label?: React.ReactNode;
	/** Help text below the control. Hidden while `error` is set. */
	hint?: React.ReactNode;
	/** Validation message below the control. Takes precedence over `hint`. */
	error?: React.ReactNode;
	/** `id` of the control the label points at. Omit it to let `Input`, `Textarea`, `Select` and `Typeahead` take a generated id. */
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
	const outer = useFieldA11y();
	const baseId = React.useId();
	const controlId = htmlFor ?? outer?.id ?? baseId;
	const labelId = label ? `${baseId}-label` : undefined;
	const errorId = error ? `${baseId}-error` : undefined;
	const hintId = !error && hint ? `${baseId}-hint` : undefined;
	const describedBy =
		[hintId, errorId, outer?.describedBy].filter(Boolean).join(" ") ||
		undefined;
	const fieldA11y = {
		id: controlId,
		labelId,
		hintId,
		describedBy,
		invalid: !!error || !!outer?.invalid,
	};

	return (
		<div className={cx("ds-field", className)}>
			{label ? (
				<label id={labelId} className="ds-field__label" htmlFor={controlId}>
					{label}
				</label>
			) : null}
			<FieldA11yContext.Provider value={fieldA11y}>
				{children}
			</FieldA11yContext.Provider>
			{error ? (
				<span id={errorId} className="ds-field__error">
					<ExclamationTriangleIcon aria-hidden="true" />
					{error}
				</span>
			) : null}
			{!error && hint ? (
				<span id={hintId} className="ds-field__hint">
					{hint}
				</span>
			) : null}
		</div>
	);
}
