/**
 * Adapter-neutral widget resolution: which built-in widget kind renders a
 * schema field. Each adapter maps the returned kind to its own component.
 */

import type { JSONSchema7 } from "json-schema";
import type { UIOptions } from "./context";
import { hasOptions } from "./schema";

/**
 * A built-in widget kind, as returned by {@link widgetKindOf}.
 *
 * @category Schema Helpers
 */
export type WidgetKind =
	| "reference"
	| "password"
	| "textarea"
	| "radio"
	| "date"
	| "datetime"
	| "time"
	| "email"
	| "url"
	| "boolean"
	| "number"
	| "select"
	| "string"
	| "fallback";

/**
 * Pick the built-in widget kind for a field, checked in this order:
 *
 *   1. `x-snc-reference` keyword → `reference`
 *   2. explicit `ui:widget` — `password` / `textarea` (string fields),
 *      `radio` (fields with options)
 *   3. a string longer than 255 characters with no `ui:widget` → `textarea`
 *   4. string `format` — `date`, `date-time`, `time`, `email`, `uri`/`url`
 *   5. `type: "boolean"` → `boolean` (even with an `enum`)
 *   6. options (`enum`/`oneOf`) → `select`; then `type` — `number`/`integer`,
 *      `string`
 *   7. otherwise `fallback`
 *
 * @category Schema Helpers
 */
export function widgetKindOf(schema: JSONSchema7, ui?: UIOptions): WidgetKind {
	if (!schema || typeof schema !== "object") return "fallback";
	if ("x-snc-reference" in schema) return "reference";

	const isString = schema.type === "string";
	const requested = ui?.["ui:widget"];
	if (isString && requested === "password") return "password";
	if (isString && requested === "textarea") return "textarea";
	if (requested === "radio" && hasOptions(schema)) return "radio";
	if (
		isString &&
		!requested &&
		typeof schema.maxLength === "number" &&
		schema.maxLength > 255
	)
		return "textarea";

	if (isString) {
		switch (schema.format) {
			case "date":
				return "date";
			case "date-time":
				return "datetime";
			case "time":
				return "time";
			case "email":
				return "email";
			case "uri":
			case "url":
				return "url";
		}
	}

	if (schema.type === "boolean") return "boolean";
	if (hasOptions(schema)) return "select";
	if (schema.type === "number" || schema.type === "integer") return "number";
	if (isString) return "string";
	return "fallback";
}
