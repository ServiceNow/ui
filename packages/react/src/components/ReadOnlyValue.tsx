/**
 * Plain label/value rendering of a field's current value.
 *
 * Used for two cases that have no native read-only affordance worth keeping:
 *   - display mode (`ui:displaymode: "display"`, or a form-level `displayMode`)
 *     — the whole field shows as label + text, no input chrome.
 *   - read-only choice-style widgets (Select, Radio) — a read-only dropdown /
 *     radio group degrades to the selected option's label.
 *
 * The text is static and selectable (so the value can be copied). Its
 * accessible name comes from the field's own label (rendered by FieldWrapper),
 * just like the editable widgets; the optional `name` is mirrored onto
 * `data-field-value` for targeting. It carries a `data-readonly` marker for
 * styling. Empty values render as an em dash. (Genuinely interactive read-only
 * controls — e.g. a read-only checkbox — keep a real `aria-readonly` on their
 * widget role; this is plain text.)
 */

import { cx } from "../lib/cx";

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
		<div
			className={cx("now-schema-form__readonly-value", className)}
			data-field-value={name}
			data-readonly="true"
		>
			{text}
		</div>
	);
}
