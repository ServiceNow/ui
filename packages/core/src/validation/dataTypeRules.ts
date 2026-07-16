/**
 * Built-in data-type validators, keyed by internal type. Each is
 * `(value) => null | errorMessage`.
 *
 * Only types NOT already covered by the JSON-Schema mapping live here: `email`
 * / `url` / `integer` / `decimal` become `format`/`type` in the transform and
 * are validated by the JSON-Schema rule, so re-validating them would duplicate
 * messages. Extend this registry for other types as needed (e.g. `ip_addr`).
 */

/** True when every character of `value` is in `allowed`. */
export function containsOnlyChars(allowed: string, value: string): boolean {
	for (const ch of value) if (!allowed.includes(ch)) return false;
	return true;
}

export type TypeValidator = (value: string) => string | null;

export const DATA_TYPE_VALIDATORS: Record<string, TypeValidator> = {
	// Phone numbers: digits, separators and punctuation only.
	ph_number: (value) =>
		containsOnlyChars(" 0123456789-+().,", value) ? null : "Invalid number",
};
