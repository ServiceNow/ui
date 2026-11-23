/**
 * Marker component. Renders nothing on its own — `<NowForm>` collects
 * these from `children`, builds an override map keyed by `name`, then
 * dispatches the appropriate widget.
 *
 * In selective mode → these define which fields render and in what order.
 * In default mode  → these layer overrides on top of the schema's fields.
 *
 * Precedence (highest wins) for a single field:
 *   1. `render` prop (if set, it replaces the widget; see `render` below)
 *   2. Markup attrs (widget, label, description, placeholder, readOnly, …)
 *   3. `uiOptions` prop
 *   4. UI Schema `ui.fields[name]`
 *   5. JSON Schema defaults
 *
 * A duplicate `name` keeps the first marker and logs a warning.
 */

import type { UIOptions, WidgetContext } from "@servicenow/ui-sdk";
import type { ReactNode } from "react";

/**
 * Argument passed to a field-level {@link NowFieldProps.validate}.
 * Calling `preventDefault()` makes this validator's result authoritative for
 * THIS field: it discards every built-in error (mandatory, JSON-Schema,
 * data-type). With `preventDefault()` and no returned message, the field is
 * valid.
 */
export type FieldValidateEvent = {
	/** Current value of this field. */
	value: unknown;
	/** All current form values (for cross-field checks). */
	data: Record<string, unknown>;
	/** Discard the built-in rules' errors for this field, keeping only this validator's (none, if it returns nothing). */
	preventDefault: () => void;
};

/**
 * Per-field validator. Return one or more error messages to mark the field
 * invalid, or `null`/`undefined`/`void` when it's valid. Runs at submit,
 * alongside (or, via `preventDefault`, instead of) the built-in rules.
 */
export type FieldValidateHandler = (
	event: FieldValidateEvent,
	// biome-ignore lint/suspicious/noConfusingVoidType: a validator may return message(s) or nothing.
) => string | string[] | null | void | Promise<string | string[] | null | void>;

export type NowFieldProps = {
	/** JSON Schema property name. */
	name: string;
	/** Force a specific widget (`'textarea'`, `'radio'`, `'password'`, custom names). */
	widget?: string;
	/** Override the field label. */
	label?: string;
	/** Help text shown below the field. */
	description?: string;
	/** Placeholder text for the input. */
	placeholder?: string;
	/** Mark this field as read-only. */
	readOnly?: boolean;
	/** Disable the field. */
	disabled?: boolean;
	/** Hint for textarea row count. */
	rows?: number;
	/**
	 * Escape hatch for less-common UI Schema keys (`'ui:options'` etc.).
	 * Merged into the resolved UI options ABOVE the schema-derived defaults
	 * but BELOW the typed props above.
	 */
	uiOptions?: UIOptions;
	/**
	 * Custom render. When provided, the function replaces the field's widget,
	 * also in display mode. The other props still apply: they're merged into
	 * the `ctx.ui` it receives (and `readOnly`/`disabled` skip validation),
	 * `validate` still runs, and the form still renders the field's error list
	 * below the returned output. The output gets no label unless you wrap it
	 * in `FieldWrapper`.
	 */
	render?: (ctx: WidgetContext) => ReactNode;
	/**
	 * Custom validation for this field, run on submit only, after the
	 * built-in rules. Never runs for a read-only, disabled, or display-mode
	 * field (including a form-level `mode="readonly"`/`"display"`). See
	 * {@link FieldValidateHandler}.
	 */
	validate?: FieldValidateHandler;
};

/** This component never renders directly — its props are read by NowForm. */
export function NowField(_props: NowFieldProps): ReactNode {
	return null;
}

// Each dist entry bundles its own NowField copy, so NowForm matches on this
// registered symbol rather than on function identity.
Object.assign(NowField, { [Symbol.for("ui-react.NowField")]: true });
