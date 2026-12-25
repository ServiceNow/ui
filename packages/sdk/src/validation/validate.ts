/**
 * Atomic field-value checks used by the validation rules — no orchestration,
 * no messages catalog. The {@link ValidationEngine} composes these into rules.
 */

import {
	hasOptions,
	isDisabled,
	isDisplayMode,
	isReadOnly,
	optionsOf,
} from "../schema";
import type { FieldSpec } from "../walk";

/**
 * Empty string / whitespace / null / [] count as "no value".
 *
 * @internal A one-off check most custom rules would just write inline.
 */
export function hasValue(value: unknown): boolean {
	if (value == null) return false;
	if (typeof value === "string") return value.trim() !== "";
	if (Array.isArray(value)) return value.length > 0;
	return true;
}

/**
 * A field the user cannot edit shouldn't be validated (they can't fix it).
 *
 * @internal Duplicates {@link isEditable}'s check over a `FieldSpec` instead
 * of a `WidgetContext` — suppressed from the public reference pending
 * consolidation, not a drop-in replacement for callers already on `isEditable`.
 */
export function isEditableField(field: FieldSpec): boolean {
	return !isReadOnly(field) && !isDisabled(field) && !isDisplayMode(field);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
// RFC 3339 full-time is allowed too: fractional seconds and an offset.
const TIME_RE =
	/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d)?$/i;
const DATE_TIME_RE =
	/^(\d{4}-\d{2}-\d{2})[T ]([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

function isCalendarDate(text: string): boolean {
	const date = new Date(`${text}T00:00:00Z`);
	return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

function isDate(text: string): boolean {
	return DATE_RE.test(text) && isCalendarDate(text);
}

function isDateTime(text: string): boolean {
	const match = DATE_TIME_RE.exec(text);
	return match !== null && isCalendarDate(match[1]);
}

/**
 * Check a present value against its JSON-Schema constraints (`type` / `format`
 * / `pattern` / length / bounds / `enum`). Emptiness is handled separately by
 * the mandatory rule. Returns the violation messages, empty when valid.
 *
 * @category Validation Engine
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
		else if (s.format === "date" && !isDate(str))
			errors.push("Enter a valid date");
		else if (s.format === "date-time" && !isDateTime(str))
			errors.push("Enter a valid date and time");
		else if (s.format === "time" && !TIME_RE.test(str))
			errors.push("Enter a valid time");
	}

	if (
		hasOptions(field.schema) &&
		!optionsOf(field.schema).some((o) => o.value === str)
	)
		errors.push("Select a valid option");

	return errors;
}
