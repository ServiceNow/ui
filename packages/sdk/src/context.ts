/**
 * Library-agnostic. Shared by every adapter (react/, future vue/, angular/).
 *
 * Defines the contract between a widget and the form that owns it.
 * The actual widget render type is adapter-specific (React.ReactNode for
 * react/, VNode for vue/, etc.), so it's parameterized below in registry.ts
 * — this file stays React-free on purpose.
 */

import type { JSONSchema7 } from "json-schema";

/**
 * Subset of a UI Schema element that applies to a single Control.
 *
 * @category Schema Helpers
 */
export type UIOptions = {
	"ui:widget"?: string;
	"ui:title"?: string;
	"ui:description"?: string;
	"ui:placeholder"?: string;
	"ui:readonly"?: boolean;
	"ui:disabled"?: boolean;
	/**
	 * Render mode for the field. `"display"` renders the value as plain,
	 * selectable label/value text (no input chrome) — distinct from
	 * `"ui:readonly"`, which keeps the field's control affordance but blocks
	 * edits. Defaults to `"edit"`.
	 */
	"ui:displaymode"?: "edit" | "display";
	"ui:help"?: string;
	"ui:options"?: Record<string, unknown>;
	[key: string]: unknown;
};

/** @category Schema Helpers */
export type WidgetContext = {
	/** Field name (the JSON Schema property key). */
	name: string;
	/** The JSON Schema for this single property. */
	schema: JSONSchema7;
	/** Optional UI Schema entry for this property. */
	ui?: UIOptions;
	/** Current value of this field (may be undefined). */
	value: unknown;
	/**
	 * Called by the widget when the user changes the value. Pass the new
	 * value's label as `displayValue`, for example a picked record's name.
	 */
	setValue: (value: unknown, displayValue?: string) => void;
	/**
	 * The label of the current value: the one passed to `setValue`, else the
	 * server's display value while the value is the one the server sent.
	 */
	displayValue?: string;
	/** True if this field is required at the schema level. */
	required?: boolean;
	/**
	 * Validation errors for this field (from the last submit attempt). Widgets
	 * pass `!!errors?.length` as `invalid` to their control so it reflects the
	 * error state; the form renders the messages beneath.
	 */
	errors?: string[];
	/** The form's Glide table, in table mode only. */
	table?: string;
	/** The form's record sys_id, in table mode only. */
	sysId?: string;
	/** The form's current values, including unsaved edits. */
	formData?: Record<string, unknown>;
};
