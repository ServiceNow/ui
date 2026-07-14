/**
 * Atomic field-value checks used by the validation rules — no orchestration,
 * no messages catalog. The {@link ValidationEngine} composes these into rules.
 */

import { optionsOf } from "../schema";
import type { FieldSpec } from "../walk";

/** Empty string / whitespace / null / [] count as "no value". */
export function hasValue(value: unknown): boolean {
	if (value == null) return false;
	if (typeof value === "string") return value.trim() !== "";
	if (Array.isArray(value)) return value.length > 0;
	return true;
}

/** A field the user cannot edit shouldn't be validated (they can't fix it). */
export function isEditableField(field: FieldSpec): boolean {
	if (field.ui?.["ui:readonly"] || field.ui?.["ui:disabled"]) return false;
	if (field.ui?.["ui:displaymode"] === "display") return false;
	if ((field.schema as { readOnly?: boolean }).readOnly) return false;
	return true;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TIME_RE = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/;

/**
 * Check a present value against its JSON-Schema constraints (`type` / `format`
 * / `pattern` / length / bounds / `enum`). Emptiness is handled separately by
 * the mandatory rule. Returns the violation messages, empty when valid.
 */
export function validateFieldValue(field: FieldSpec, value: unknown): string[] {
	const s = field.schema as {
		type?: string;
		minimum?: number;
		maximum?: number;
		minLength?: number;
		maxLength?: number;
		pattern?: string;
		format?: string;
	};
	const errors: string[] = [];

	if (s.type === "integer" || s.type === "number") {
		const n = typeof value === "number" ? value : Number(value);
		if (Number.isNaN(n)) {
			errors.push("Enter a valid number");
		} else {
			if (s.type === "integer" && !Number.isInteger(n))
				errors.push("Enter a whole number");
			if (typeof s.minimum === "number" && n < s.minimum)
				errors.push(`Must be at least ${s.minimum}`);
			if (typeof s.maximum === "number" && n > s.maximum)
				errors.push(`Must be at most ${s.maximum}`);
		}
	}

	const str = typeof value === "string" ? value : String(value ?? "");

	if (typeof s.minLength === "number" && str.length < s.minLength)
		errors.push(`Must be at least ${s.minLength} characters`);
	if (typeof s.maxLength === "number" && str.length > s.maxLength)
		errors.push(`Must be at most ${s.maxLength} characters`);

	if (typeof s.pattern === "string") {
		try {
			if (!new RegExp(s.pattern).test(str))
				errors.push("Value does not match the required format");
		} catch {
			// An invalid pattern in the schema is a schema bug, not a user error.
		}
	}

	if (typeof s.format === "string") {
		if (s.format === "email" && !EMAIL_RE.test(str))
			errors.push("Enter a valid email address");
		else if (
			(s.format === "uri" || s.format === "url") &&
			!/^\S+:\S+$/.test(str)
		)
			errors.push("Enter a valid URL");
		else if (s.format === "date" && !DATE_RE.test(str))
			errors.push("Enter a valid date");
		else if (s.format === "date-time" && !DATE_TIME_RE.test(str))
			errors.push("Enter a valid date and time");
	}

	const options = optionsOf(field.schema);
	if (options.length > 0 && !options.some((o) => o.value === str))
		errors.push("Select a valid option");

	return errors;
}
