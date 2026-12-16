/**
 * Built-in data-type validators, keyed by internal type. Each is
 * `(value) => null | errorMessage`.
 *
 * Only types NOT already covered by the JSON-Schema mapping live here: `email`
 * / `url` / `integer` / `decimal` become `format`/`type` in the transform and
 * are validated by the JSON-Schema rule, so re-validating them would duplicate
 * messages. Extend this registry for other types as needed (e.g. `ip_addr`).
 */

import { InternalColumnTypes } from "../glide/internal-column-types";

/**
 * True when every character of `value` is in `allowed`.
 *
 * @internal A one-off check most custom validators would just write inline.
 */
export function containsOnlyChars(allowed: string, value: string): boolean {
	for (const ch of value) if (!allowed.includes(ch)) return false;
	return true;
}

/** @internal Only relevant to entries of {@link DATA_TYPE_VALIDATORS} below. */
export type TypeValidator = (value: string) => string | null;

/**
 * Each entry is `(value: string) => string | null` — `null` means valid.
 *
 * @category Validation Engine
 */
export const DATA_TYPE_VALIDATORS: Record<string, TypeValidator> = {
	// Phone numbers: digits, separators and punctuation only.
	[InternalColumnTypes.PhNumber]: (value) =>
		containsOnlyChars(" 0123456789-+().,", value) ? null : "Invalid number",
};
