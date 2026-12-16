/**
 * Coerce GraphQL `recordValues` entries into typed JS values the widgets
 * expect.
 *
 * Glide returns every scalar as a string ("true", "0", "2026-06-01 09:30:00"),
 * but widgets expect proper JS types:
 *   - boolean widget wants `true`/`false`
 *   - number widget wants a finite number
 *   - time widget wants "HH:mm:ss" (a date prefix is dropped)
 *   - datetime widget wants "YYYY-MM-DDTHH:mm:ss" (with the `T`, not a space)
 *
 * Choice, radio and reference values stay as strings — they match `oneOf.const`
 * entries and sys_ids respectively.
 */

import type { JSONSchema7 } from "json-schema";
import { canonicalDateTime } from "./api";
import { InternalColumnTypes } from "./internal-column-types";
import type { ElementData, ElementDictionary, RecordValue } from "./types";

function isReferenceField(el: ElementData): boolean {
	return (
		typeof el.reference === "string" &&
		el.reference.length > 0 &&
		(el.dictionary.internalType === InternalColumnTypes.Reference ||
			el.dictionary.type === InternalColumnTypes.Reference)
	);
}

function hasChoices(el: ElementData): boolean {
	return Array.isArray(el.choices) && el.choices.length > 0;
}

function coerceValue(rawValue: string, el: ElementData): unknown {
	if (rawValue === "" || rawValue == null) return undefined;
	if (hasChoices(el) || isReferenceField(el)) return String(rawValue);

	const dict: ElementDictionary = el.dictionary;
	const t = (dict.internalType || dict.type || "").toLowerCase();

	switch (t) {
		case InternalColumnTypes.Boolean: {
			const s = String(rawValue).toLowerCase();
			return s === "true" || s === "1";
		}
		case InternalColumnTypes.Integer:
		case InternalColumnTypes.LongInt: {
			const n = Number.parseInt(String(rawValue), 10);
			return Number.isFinite(n) ? n : undefined;
		}
		case InternalColumnTypes.Decimal:
		case InternalColumnTypes.Float:
		case InternalColumnTypes.Currency:
		case InternalColumnTypes.Price: {
			const n = Number.parseFloat(String(rawValue));
			return Number.isFinite(n) ? n : undefined;
		}
		case InternalColumnTypes.GlideDateTime:
		case InternalColumnTypes.DateTime:
			// "YYYY-MM-DD HH:MM:SS" → "YYYY-MM-DDTHH:MM:SS" for datetime-local
			return String(rawValue).replace(" ", "T");
		case InternalColumnTypes.GlideTime:
			// Drop a stray date prefix (`1970-01-01 01:30:00`).
			return String(rawValue).replace(/^\d{4}-\d{2}-\d{2}[T ]/, "");
		default:
			return String(rawValue);
	}
}

/**
 * Build the form's initial `data` object — one entry per record value,
 * coerced to the right JS type via the matching element's dictionary.
 *
 * @internal {@link loadGlideForm} already does this — only useful when
 * hand-rolling your own loader against a raw `FormLayout`.
 */
export function recordValuesToData(
	recordValues: RecordValue[],
	elementsData: ElementData[],
): Record<string, unknown> {
	const byName = new Map(elementsData.map((e) => [e.name, e]));
	const out: Record<string, unknown> = {};

	for (const rv of recordValues ?? []) {
		const el = byName.get(rv.name);
		if (!el) {
			// Unknown element — surface the raw value so it isn't lost.
			if (rv.value !== "" && rv.value != null) out[rv.name] = rv.value;
			continue;
		}
		const coerced = coerceValue(rv.value, el);
		if (coerced !== undefined) out[rv.name] = coerced;
	}

	return out;
}

/**
 * The reverse of {@link recordValuesToData}: add seconds to date-times and
 * times, since the server stores `YYYY-MM-DDTHH:mm` as midnight and clears
 * `HH:mm`, and write numbers without an exponent, which the server misreads as
 * display text (`1e-7` as 1.07).
 *
 * @internal Used by the NowForm adapters before saving.
 */
export function dataToWriteValues(
	data: Record<string, unknown>,
	schema: JSONSchema7,
): Record<string, unknown> {
	const properties = (schema.properties ?? {}) as Record<string, JSONSchema7>;
	const out = { ...data };
	for (const [name, value] of Object.entries(data)) {
		if (
			typeof value === "number" &&
			Number.isFinite(value) &&
			/e/i.test(String(value))
		) {
			out[name] = value.toLocaleString("en-US", {
				useGrouping: false,
				maximumFractionDigits: 20,
			});
			continue;
		}
		if (typeof value !== "string") continue;
		const prop = properties[name];
		if (!prop || typeof prop !== "object") continue;
		if (prop.format === "date-time") {
			out[name] = canonicalDateTime(value) ?? value;
		} else if (prop.format === "time" && /^\d{2}:\d{2}$/.test(value)) {
			out[name] = `${value}:00`;
		}
	}
	return out;
}

/**
 * Per-field display values, keyed by element name. Used by the reference
 * widget (and others) to show the resolved label instead of the raw
 * sys_id / coded value.
 *
 * @internal {@link loadGlideForm} already does this — only useful when
 * hand-rolling your own loader against a raw `FormLayout`.
 */
export function recordValuesToDisplayValues(
	recordValues: RecordValue[],
): Record<string, string> {
	const out: Record<string, string> = {};
	for (const rv of recordValues ?? []) {
		if (rv.displayValue != null && rv.displayValue !== "") {
			out[rv.name] = rv.displayValue;
		}
	}
	return out;
}
