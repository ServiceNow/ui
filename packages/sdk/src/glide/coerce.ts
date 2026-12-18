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
 * Choice and reference values stay as strings — they match `oneOf.const`
 * entries and sys_ids respectively.
 */

import type { JSONSchema7 } from "json-schema";
import { canonicalDateTime } from "./api";
import {
	COLUMN_TYPES_WITHOUT_WIDGET,
	InternalColumnTypes,
} from "./internal-column-types";
import { INTERNAL_TYPE_KEYWORD } from "./reference";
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

/**
 * True when `text` is a whole number that a JavaScript number can't hold or
 * print exactly, such as a `longint` above 2^53. Keep such a value as its text.
 *
 * @internal Used by the form loader and the number widget.
 */
export function losesIntegerPrecision(text: string): boolean {
	if (!/^-?\d+$/.test(text)) return false;
	const n = Number(text);
	if (Number.isSafeInteger(n)) return false;
	return String(n) !== text.replace(/^(-?)0+(?=\d)/, "$1");
}

function coerceValue(rawValue: string, el: ElementData): unknown {
	const dict: ElementDictionary = el.dictionary;
	const t = (dict.internalType || dict.type || "").toLowerCase();
	if (rawValue === "" || rawValue == null) return undefined;
	if (t === InternalColumnTypes.Password2) return undefined;
	if (hasChoices(el) || isReferenceField(el)) return String(rawValue);

	switch (t) {
		case InternalColumnTypes.Boolean: {
			const s = String(rawValue).toLowerCase();
			return s === "true" || s === "1";
		}
		case InternalColumnTypes.Integer:
		case InternalColumnTypes.LongInt: {
			if (losesIntegerPrecision(String(rawValue))) return String(rawValue);
			const n = Number.parseInt(String(rawValue), 10);
			return Number.isFinite(n) ? n : undefined;
		}
		case InternalColumnTypes.Decimal:
		case InternalColumnTypes.Float: {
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
 * coerced to the right JS type via the matching element's dictionary. A
 * `password2` value is left out, so its ciphertext never reaches the page.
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

function internalTypeOfProperty(prop: JSONSchema7 | undefined): string {
	const type = (prop as Record<string, unknown> | undefined)?.[
		INTERNAL_TYPE_KEYWORD
	];
	return typeof type === "string" ? type.toLowerCase() : "";
}

function isUnsavedField(
	prop: JSONSchema7 | undefined,
	value: unknown,
): boolean {
	const type = internalTypeOfProperty(prop);
	if (COLUMN_TYPES_WITHOUT_WIDGET.has(type)) return true;
	return (
		type === InternalColumnTypes.Password2 && (value == null || value === "")
	);
}

/**
 * Drop the fields a save must not write: types the form shows read-only
 * because it has no widget for them (`glide_list`, `document_id`,
 * `conditions`, `table_name`, `glide_duration`), and a `password2` field the
 * user left empty, which keeps the stored secret.
 *
 * @internal Used by the NowForm adapters before saving and before a UI action.
 */
export function omitUnsavedFields(
	data: Record<string, unknown>,
	schema: JSONSchema7,
): Record<string, unknown> {
	const properties = (schema.properties ?? {}) as Record<string, JSONSchema7>;
	return Object.fromEntries(
		Object.entries(data).filter(
			([name, value]) => !isUnsavedField(properties[name], value),
		),
	);
}

/**
 * The reverse of {@link recordValuesToData}: add seconds to date-times and
 * times, since the server stores `YYYY-MM-DDTHH:mm` as midnight and clears
 * `HH:mm`, and write numbers as plain decimal text, since the server reads a
 * JSON number through Java's exponent form and misreads it (`10000000.5` as 1).
 * Fields {@link omitUnsavedFields} drops are left out.
 *
 * @internal Used by the NowForm adapters before saving.
 */
export function dataToWriteValues(
	data: Record<string, unknown>,
	schema: JSONSchema7,
): Record<string, unknown> {
	const properties = (schema.properties ?? {}) as Record<string, JSONSchema7>;
	const saved = omitUnsavedFields(data, schema);
	const out = { ...saved };
	for (const [name, value] of Object.entries(saved)) {
		if (typeof value === "number" && Number.isFinite(value)) {
			const plain = value === 0 ? 0 : value;
			out[name] = plain.toLocaleString("en-US", {
				useGrouping: false,
				maximumSignificantDigits: 21,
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

const SECRET_COLUMN_TYPES: ReadonlySet<string> = new Set([
	InternalColumnTypes.Password,
	InternalColumnTypes.Password2,
]);

/**
 * Per-field display values, keyed by element name. Used by the reference
 * widget (and others) to show the resolved label instead of the raw
 * sys_id / coded value. The platform masks every `password` and `password2`
 * field, even an empty one, so pass `elementsData` to keep the mask only on a
 * field whose value says it stores a secret. A one-way `password` field always
 * loads empty, so it never keeps the mask.
 *
 * @internal {@link loadGlideForm} already does this — only useful when
 * hand-rolling your own loader against a raw `FormLayout`.
 */
export function recordValuesToDisplayValues(
	recordValues: RecordValue[],
	elementsData: ElementData[] = [],
): Record<string, string> {
	const secretFields = new Set(
		elementsData
			.filter((el) =>
				SECRET_COLUMN_TYPES.has(
					(
						el.dictionary.internalType ||
						el.dictionary.type ||
						""
					).toLowerCase(),
				),
			)
			.map((el) => el.name),
	);
	const out: Record<string, string> = {};
	for (const rv of recordValues ?? []) {
		if (secretFields.has(rv.name) && !rv.value) continue;
		if (rv.displayValue != null && rv.displayValue !== "") {
			out[rv.name] = rv.displayValue;
		}
	}
	return out;
}
