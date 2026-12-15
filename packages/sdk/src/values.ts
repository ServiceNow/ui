/**
 * Value coercion between a field's stored value and what a widget edits.
 * Pure functions — every adapter's widgets read and write values through
 * these, so a number, boolean or choice field stores the same thing whichever
 * renderer edited it.
 */

import type { JSONSchema7 } from "json-schema";

/**
 * A stored value as display text: `""` for `null`/`undefined`, else
 * `String(value)`.
 *
 * @category Schema Helpers
 */
export function valueString(value: unknown): string {
	return value == null ? "" : String(value);
}

/**
 * Whether a boolean field's value is checked: `true` or the platform's
 * `"true"` string.
 *
 * @category Schema Helpers
 */
export function toBoolean(value: unknown): boolean {
	return value === true || value === "true";
}

/**
 * Map a chosen option value back to the schema's own `enum`/`oneOf` value.
 * `optionsOf` stringifies option values; this restores their type, so a
 * numeric or boolean choice stores a number or boolean. A value the schema
 * doesn't list (e.g. a live-fetched dependent choice) passes through as the
 * string it is.
 *
 * @category Schema Helpers
 */
export function schemaValueOf(schema: JSONSchema7, value: string): unknown {
	const values = Array.isArray(schema.oneOf)
		? schema.oneOf.map((entry) =>
				typeof entry === "object" && entry !== null ? entry.const : undefined,
			)
		: (schema.enum ?? []);
	const match = values.find(
		(candidate) => candidate != null && String(candidate) === value,
	);
	return match === undefined ? value : match;
}

/**
 * Options for {@link parseNumberInput}.
 *
 * @category Schema Helpers
 */
export type ParseNumberOptions = {
	/**
	 * Keep text that isn't a finished number (`-`, `.`, `1e`) as the raw
	 * string instead of dropping it. For a free-text input with no native
	 * number handling, where the stored value is also what the user sees.
	 * Defaults to `false`.
	 */
	keepPartial?: boolean;
};

/**
 * Parse what the user typed into a number field. Empty input is
 * `undefined`. An `integer` schema parses with `parseInt`, anything else with
 * `parseFloat`; input that doesn't parse is `undefined` — or, with
 * `keepPartial`, the raw text.
 *
 * @category Schema Helpers
 */
export function parseNumberInput(
	raw: string,
	schema?: JSONSchema7,
	options: ParseNumberOptions = {},
): unknown {
	if (raw === "") return undefined;
	if (options.keepPartial) {
		const num = Number(raw);
		const looksNumeric =
			/^-?\d*\.?\d*$/.test(raw) && raw !== "-" && raw !== ".";
		return Number.isFinite(num) && looksNumeric ? num : raw;
	}
	const n =
		schema?.type === "integer"
			? Number.parseInt(raw, 10)
			: Number.parseFloat(raw);
	return Number.isFinite(n) ? n : undefined;
}

/**
 * A number field's input constraints from its schema: `step` from
 * `multipleOf` (`"1"` for an integer, else `"any"`), and `minimum`/`maximum`.
 *
 * @category Schema Helpers
 */
export function numberConstraints(schema: JSONSchema7): {
	step: string;
	min: number | undefined;
	max: number | undefined;
} {
	return {
		step:
			typeof schema.multipleOf === "number"
				? String(schema.multipleOf)
				: schema.type === "integer"
					? "1"
					: "any",
		min: typeof schema.minimum === "number" ? schema.minimum : undefined,
		max: typeof schema.maximum === "number" ? schema.maximum : undefined,
	};
}

/**
 * A platform date-time (`2026-08-18 11:00:00`) in the `T`-separated form a
 * `datetime-local` input expects. Empty for no value.
 *
 * @category Schema Helpers
 */
export function toDateTimeLocal(value: unknown): string {
	return valueString(value).replace(" ", "T");
}

/**
 * The index of the option matching a stored value (compared as strings, the
 * way `optionsOf` stores option values), or `-1`.
 *
 * @category Schema Helpers
 */
export function optionIndexOf(
	options: readonly { value: string }[],
	value: unknown,
): number {
	const v = valueString(value);
	return options.findIndex((o) => o.value === v);
}
