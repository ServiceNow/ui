import { ExclamationTriangleIcon } from "@radix-ui/react-icons";
import React from "react";
import { cx } from "../../lib/cx";
import { useFieldA11y } from "./FieldWrapper";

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
	/** Icon or short text pinned inside the field's trailing edge. Not clickable: use `endAction` for anything interactive. */
	endIcon?: React.ReactNode;
	/** Clickable content such as a button, pinned inside the field's trailing edge. Replaces `endIcon`. Does not inherit `disabled` or `readOnly`. */
	endAction?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
	function Input(
		{
			className,
			size = "md",
			invalid,
			startIcon,
			endIcon,
			endAction,
			style,
			id,
			"aria-describedby": describedBy,
			...rest
		},
		ref,
	) {
		const fieldA11y = useFieldA11y();
		const actionRef = React.useRef<HTMLSpanElement>(null);
		const [actionWidth, setActionWidth] = React.useState<number>();
		const hasAction = !!endAction;

		React.useLayoutEffect(() => {
			const action = actionRef.current;
			if (!hasAction || !action) return;
			const measure = () => setActionWidth(action.offsetWidth);
			measure();
			const observer = new ResizeObserver(measure);
			observer.observe(action);
			return () => observer.disconnect();
		}, [hasAction]);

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

		const hasEndIcon = !!endIcon && !hasAction;

		if (!startIcon && !hasEndIcon && !hasAction) return input;

		return (
			<span
				className={cx(
					"ds-input-wrap",
					!!startIcon && "ds-input-wrap--leading",
					hasEndIcon && "ds-input-wrap--trailing",
					hasAction && "ds-input-wrap--action",
				)}
				style={
					actionWidth === undefined
						? undefined
						: ({ "--_action-width": `${actionWidth}px` } as React.CSSProperties)
				}
			>
				{startIcon ? (
					<span className="ds-input-wrap__affix ds-input-wrap__affix--leading">
						{startIcon}
					</span>
				) : null}
				{input}
				{hasEndIcon ? (
					<span className="ds-input-wrap__affix ds-input-wrap__affix--trailing">
						{endIcon}
					</span>
				) : null}
				{hasAction ? (
					<span ref={actionRef} className="ds-input-wrap__action">
						{endAction}
					</span>
				) : null}
			</span>
		);
	},
);

/**
 * Label / hint / error scaffolding around a single, hand-built form control.
 * You own the `id` and pass it via `htmlFor`. For a schema-driven field inside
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
			{error ? (
				<span className="ds-field__error">
					<ExclamationTriangleIcon aria-hidden="true" />
					{error}
				</span>
			) : null}
			{!error && hint ? <span className="ds-field__hint">{hint}</span> : null}
		</div>
	);
}
