/**
 * Reference-field logic — the three capabilities a ServiceNow reference
 * field needs, kept adapter-neutral so any UI adapter (react/, ink/) can
 * wire them into a widget:
 *
 *   1. {@link getReferenceTarget} / {@link getReferenceSelection} — the
 *      field's target table + display field, and its current value/label.
 *   2. {@link getReferenceQueryParams} — the query/filter params (reference
 *      qualifier and overrides) used to scope the lookup.
 *   3. {@link lookupReferences} — async search by typed text, honoring a
 *      leading `*` as a "contains" search (ServiceNow `chars` semantics).
 *
 * The reference target + display field come from the `x-snc-reference`
 * keyword that `transform.ts` writes onto the field's JSON Schema.
 */

import type { JSONSchema7 } from "json-schema";
import { type FetchReferenceDataOptions, fetchReferenceData } from "./api";
import type { RequestOptions } from "./config";
import type { ReferenceDataRecord, ReferenceDataRetriever } from "./types";

/**
 * Extension keyword the transform writes onto reference-field schemas.
 *
 * @category Schema Helpers
 */
export const REFERENCE_KEYWORD = "x-snc-reference";

/**
 * Extension keyword marking a field's dictionary internal type (e.g.
 * `ph_number`), read by the validation engine's `dataTypeRule`. Written by
 * `transform.ts`.
 *
 * @category Schema Helpers
 */
export const INTERNAL_TYPE_KEYWORD = "x-snc-internal-type";

/**
 * Extension keyword marking a field whose options depend on another field —
 * a dependent choice list or a reference field with a field-driven reference
 * qualifier. Written by `transform.ts` onto both kinds.
 *
 * @category Schema Helpers
 */
export const DEPENDENT_KEYWORD = "x-snc-dependent";

/**
 * Shape of the `x-snc-dependent` extension on a dependent field's schema.
 *
 * @category Schema Helpers
 */
export type DependentExtension = {
	/** Controlling field whose value scopes this field's options. */
	field: string;
	/** For dependent choices, the table the choice list is sourced from. */
	table?: string;
};

/**
 * The name of the field this one depends on, or null when it's independent.
 * Reads the `x-snc-dependent` extension; a consumer can watch the named field
 * and refresh this field's options (choices / reference matches) when it
 * changes.
 *
 * @category Schema Helpers
 */
export function getDependentField(schema: JSONSchema7): string | null {
	if (!schema || typeof schema !== "object") return null;
	const ext = (schema as Record<string, unknown>)[DEPENDENT_KEYWORD];
	if (!ext || typeof ext !== "object") return null;
	const field = (ext as DependentExtension).field;
	return typeof field === "string" && field ? field : null;
}

/**
 * Shape of the `x-snc-reference` extension on a field's JSON Schema.
 *
 * @category Schema Helpers
 */
export type ReferenceExtension = {
	table?: string;
	displayField?: string;
	/** Optional pre-applied encoded query / reference qualifier. */
	query?: string;
};

/**
 * Where a reference field points and what column it displays.
 *
 * @category Schema Helpers
 */
export type ReferenceTarget = {
	/** Target table (e.g. `sys_user`). */
	table: string;
	/** Field used as the display value (e.g. `name`). */
	displayField: string;
};

/**
 * The currently-stored value of a reference field.
 *
 * @category Form API
 */
export type ReferenceSelection = {
	/** Record sys_id stored on the field. */
	value: string;
	/** Human-readable label (display value), falling back to the sys_id. */
	label: string;
};

/**
 * A normalized, selectable reference option from a lookup.
 *
 * @category Form API
 */
export type ReferenceOption = {
	/** Record sys_id — the value stored on the field when chosen. */
	value: string;
	/** Display label (the referenceKey field's value). */
	label: string;
	/** Secondary columns the platform surfaced, keyed by column name. */
	fields: Record<string, string>;
};

/**
 * Query/filter params that scope a reference lookup.
 *
 * @category Schema Helpers
 */
export type ReferenceQueryParams = Pick<
	FetchReferenceDataOptions,
	| "query"
	| "ignoreRefQual"
	| "referenceKey"
	| "overrideReferenceTable"
	| "orderByDisplayColumn"
>;

/* ─── 1. target table + current value ─── */

/**
 * Read the raw `x-snc-reference` extension, or null if absent/malformed.
 *
 * @category Schema Helpers
 */
export function getReferenceExtension(
	schema: JSONSchema7,
): ReferenceExtension | null {
	if (!schema || typeof schema !== "object") return null;
	const ext = (schema as Record<string, unknown>)[REFERENCE_KEYWORD];
	return ext && typeof ext === "object" ? (ext as ReferenceExtension) : null;
}

/**
 * The field's reference target. Returns null when the schema isn't a
 * reference field. `displayField` defaults to `name`.
 *
 * @category Schema Helpers
 */
export function getReferenceTarget(
	schema: JSONSchema7,
): ReferenceTarget | null {
	const ext = getReferenceExtension(schema);
	if (!ext?.table) return null;
	return { table: ext.table, displayField: ext.displayField || "name" };
}

/**
 * The field's current value, pairing the stored sys_id with its display
 * label. Returns null when there's no value. `displayValue` is the
 * server-resolved label (from the form layout's recordValues).
 *
 * @category Form API
 */
export function getReferenceSelection(
	value: unknown,
	displayValue?: string,
): ReferenceSelection | null {
	if (value == null || value === "") return null;
	const sysId = String(value);
	return { value: sysId, label: displayValue || sysId };
}

/* ─── 2. query / filter params ─── */

/**
 * Build the query/filter params for a lookup, seeded from the schema's
 * reference extension (its display field + any pre-applied query) and
 * merged with caller `overrides`. The server still applies the field's own
 * reference qualifier from (table, field) unless `ignoreRefQual` is set.
 *
 * @category Schema Helpers
 */
export function getReferenceQueryParams(
	schema: JSONSchema7,
	overrides: ReferenceQueryParams = {},
): ReferenceQueryParams {
	const target = getReferenceTarget(schema);
	const ext = getReferenceExtension(schema);
	return {
		query: ext?.query || undefined,
		referenceKey: target?.displayField,
		orderByDisplayColumn: true,
		...stripUndefined(overrides),
	};
}

/* ─── 3. async lookup ─── */

/** @category Form API */
export type LookupReferencesOptions = {
	/** Parent record table (e.g. `sc_req_item`). */
	table: string;
	/** Reference field name on that table (e.g. `watch_list`). */
	field: string;
	/** Typed text. A leading `*` makes it a "contains" search. */
	chars: string;
	/** Parent record sys_id, for reference-qualifier context. */
	sysId?: string;
	/** Max rows. Defaults to 25. */
	limit?: number;
	/** Query/filter params, e.g. from {@link getReferenceQueryParams}. */
	params?: ReferenceQueryParams;
	/**
	 * The parent record's unsaved field values, serialized as a JSON object of
	 * field name → value (see {@link serializeReferenceChanges}). The server
	 * merges these onto the record before evaluating the field's reference
	 * qualifier, so dependent references (e.g. a department filtered by the
	 * just-picked company) reflect edits that haven't been saved yet.
	 */
	serializedChanges?: string;
} & RequestOptions;

/**
 * Look up reference records matching the typed text. The `chars` value is
 * passed through verbatim so ServiceNow's wildcard semantics are honored —
 * a leading `*` (e.g. `*abel`) performs a "contains" search, otherwise it's
 * "starts with". Returns the matched records mapped to {@link ReferenceOption},
 * with the user's recent selections that match merged in. Results stay in
 * display-value order unless `params.orderByDisplayColumn` is `false`, in
 * which case recent selections come first.
 *
 * @category Form API
 */
export async function lookupReferences(
	options: LookupReferencesOptions,
): Promise<ReferenceOption[]> {
	const {
		instance,
		table,
		field,
		chars,
		sysId,
		limit,
		params = {},
		serializedChanges,
	} = options;
	const retriever = await fetchReferenceData({
		table,
		field,
		chars,
		sysId,
		limit,
		serializedChanges,
		...params,
		instance,
	});
	const sortByDisplayValue = params.orderByDisplayColumn !== false;
	return mergeRecentSelections(retriever, sortByDisplayValue).map(
		toReferenceOption,
	);
}

function mergeRecentSelections(
	retriever: ReferenceDataRetriever,
	sortByDisplayValue: boolean,
): ReferenceDataRecord[] {
	const recent = retriever.referenceRecentDataList;
	if (recent.length === 0) return retriever.referenceDataList;
	const recentIds = new Set(recent.map((record) => record.sysId));
	const merged = [
		...recent,
		...retriever.referenceDataList.filter(
			(record) => !recentIds.has(record.sysId),
		),
	];
	if (!sortByDisplayValue) return merged;
	return merged.sort((a, b) =>
		a.referenceKeyValue.localeCompare(b.referenceKeyValue, undefined, {
			sensitivity: "base",
		}),
	);
}

/**
 * Serialize a record's live field values into the `serializedChanges` JSON the
 * `referenceDataRetriever` expects: a flat object of field name → string value.
 * Values are coerced to strings (matching how the platform serializes field
 * state). Only `null`/`undefined` are dropped — an empty string is kept, since
 * a *cleared* field must be sent as `""` so the server's reference qualifier
 * sees it as emptied rather than reverting to the saved value. (Fields that
 * were never set aren't present in `data`, so this doesn't flood the payload.)
 * Returns `undefined` when there's nothing to send, so callers can omit it.
 *
 * @internal Wire-format helper — callers pass form state and let the fetcher
 * serialize it; this is exported for adapter authors, not the normal path.
 */
export function serializeReferenceChanges(
	data: Record<string, unknown> | undefined,
): string | undefined {
	if (!data) return undefined;
	const changes: Record<string, string> = {};
	for (const [key, value] of Object.entries(data)) {
		if (value == null) continue;
		changes[key] = typeof value === "string" ? value : String(value);
	}
	return Object.keys(changes).length ? JSON.stringify(changes) : undefined;
}

/**
 * Map a raw reference record to a normalized option.
 *
 * @internal Wire-format helper — {@link lookupReferences} already applies
 * this to every record it returns; exported for adapter authors working
 * directly against {@link fetchReferenceData}'s raw payload.
 */
export function toReferenceOption(
	record: ReferenceDataRecord,
): ReferenceOption {
	const fields: Record<string, string> = {};
	for (const { key, value } of record.referenceData ?? []) fields[key] = value;
	return { value: record.sysId, label: record.referenceKeyValue, fields };
}

function stripUndefined<T extends object>(obj: T): Partial<T> {
	return Object.fromEntries(
		Object.entries(obj).filter(([, v]) => v !== undefined),
	) as Partial<T>;
}
