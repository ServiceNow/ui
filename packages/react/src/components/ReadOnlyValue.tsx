import { cx } from "../lib/cx";
import { Input } from "./Input";

export interface ReadOnlyValueProps {
	/** The resolved display string. Empty/blank renders as an em dash. */
	value: string;
	/** Field name, mirrored onto `data-field-value` for targeting. */
	name?: string;
	className?: string;
}

export function ReadOnlyValue({ value, name, className }: ReadOnlyValueProps) {
	const text = value?.trim() ? value : "—";
	return (
		<Input
			className={cx("now-schema-form__readonly-value", className)}
			data-field-value={name}
			data-readonly="true"
			name={name}
			value={text}
			readOnly
		/>
	);
}
