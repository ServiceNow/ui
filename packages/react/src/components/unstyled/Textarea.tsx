import React from "react";
import { cx } from "../../lib/cx";

export interface TextareaProps
	extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
	/**
	 * Mark the field as failing validation — sets `aria-invalid` and the error
	 * styling.
	 * @default false
	 */
	invalid?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
	function Textarea({ className, invalid, ...rest }, ref) {
		return (
			<textarea
				ref={ref}
				className={cx("ds-textarea", className)}
				aria-invalid={invalid || undefined}
				{...rest}
			/>
		);
	},
);
