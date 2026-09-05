import React from "react";
import { cx } from "../../lib/cx";
import { useFieldA11y } from "./FieldWrapper";

export interface TextareaProps
	extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
	/**
	 * Mark the field as failing validation — sets `aria-invalid` and the error
	 * styling. Inside a `<NowForm>` field this defaults to whether that field
	 * has errors, so most widgets never need to pass it.
	 * @default false
	 */
	invalid?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
	function Textarea(
		{ className, invalid, id, "aria-describedby": describedBy, ...rest },
		ref,
	) {
		const fieldA11y = useFieldA11y();
		return (
			<textarea
				ref={ref}
				id={id ?? fieldA11y?.id}
				className={cx("ds-textarea", className)}
				aria-invalid={(invalid ?? fieldA11y?.invalid) || undefined}
				aria-describedby={describedBy ?? fieldA11y?.describedBy}
				{...rest}
			/>
		);
	},
);
