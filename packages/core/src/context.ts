/**
 * Library-agnostic. Shared by every adapter (react/, future vue/, angular/).
 *
 * Defines the contract between a widget and the form that owns it.
 * The actual widget render type is adapter-specific (React.ReactNode for
 * react/, VNode for vue/, etc.), so it's parameterized below in registry.ts
 * — this file stays React-free on purpose.
 */

import type { JSONSchema7 } from "json-schema";
import type { Option } from "./schema";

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
	/** Called by the widget when the user changes the value. */
	setValue: (value: unknown) => void;
	/**
	 * For reference fields and other cases where the server returned a
	 * separate "display" string distinct from the raw value.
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
	/**
	 * Report this field's current live option list (e.g. after a dependent
	 * choice field re-fetches on its controlling field changing), so
	 * validation checks the live list instead of the schema's load-time one.
	 * Only meaningful for choice-type widgets; omitted elsewhere.
	 */
	setOptions?: (options: Option[]) => void;
};

/**
 * Tester: returns a positive number (the "rank") if this widget can render
 * the given schema, or a falsy value if it can't. Higher rank wins.
 *
 *   - rank 1   — generic default (e.g. any string)
 *   - rank 5   — type-specific default (boolean, integer, etc.)
 *   - rank 10  — format-specific default (date, email)
 *   - rank 20  — `'ui:widget'` explicit override (radio, textarea)
 *   - rank 50  — custom-keyword markers (x-snc-reference)
 *   - rank 100 — consumer-registered overrides (escape hatch)
 *
 * @category Schema Helpers
 */
export type Tester = (schema: JSONSchema7, ui?: UIOptions) => number | false;
