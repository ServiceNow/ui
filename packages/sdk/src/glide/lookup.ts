/**
 * The client-side half of data lookups: when a field changes, evaluate every
 * data-lookup definition it drives, follow cascades, and collect what they
 * recomputed.
 */

import {
	type RunDataLookupParams,
	runDataLookup,
	serializeFormFields,
} from "./api";
import type { RequestOptions } from "./config";
import type {
	DataLookupDefinition,
	DataLookupField,
	DataLookupResult,
} from "./types";

/**
 * Inputs for {@link recomputeDataLookups}.
 *
 * @category Form API
 */
export type RecomputeDataLookupsParams = {
	/** Table being edited. */
	table: string;
	/** Record sys_id. Omit it for a new record. */
	sysId?: string;
	/** Data-lookup field map from the loaded form (`LoadGlideFormResult`). */
	fields: readonly DataLookupField[] | undefined;
	/** The record's encoded state (form layout `encodedRecord`). */
	encodedRecord?: string;
	/** The field that just changed. */
	changedField: string;
	/** The form's values after the change. */
	data: Record<string, unknown>;
	/** The form's display values. */
	displayValues?: Record<string, string>;
	/**
	 * Evaluates one definition. Defaults to {@link runDataLookup}; pass your
	 * own to add caching, or to stub the request.
	 */
	run?: (params: RunDataLookupParams) => Promise<DataLookupResult[]>;
} & RequestOptions;

/**
 * Fields a recompute returned: raw values and their resolved labels.
 *
 * @category Form API
 */
export type DataLookupUpdates = {
	/** Raw value per field name, for every field any lookup returned (changed or not). */
	values: Record<string, string>;
	/** Display value per field name, for the same fields as `values`. */
	displayValues: Record<string, string>;
};

/**
 * Recompute derived fields after `changedField` changed — the platform form's
 * data-lookup behavior (incident `priority` from `impact` + `urgency`).
 * Every definition the field drives is evaluated in turn; if a recomputed
 * field itself drives a lookup, its definitions are queued and run too, each
 * seeing the results so far. A failing definition is skipped, not fatal.
 * Resolves to `null` when no lookup returned a field.
 *
 * @category Form API
 */
export async function recomputeDataLookups(
	params: RecomputeDataLookupsParams,
): Promise<DataLookupUpdates | null> {
	const {
		table,
		sysId,
		fields,
		encodedRecord,
		changedField,
		data,
		displayValues = {},
		instance,
		run = runDataLookup,
	} = params;
	const byField = new Map<string, DataLookupField>();
	for (const f of fields ?? []) byField.set(f.field, f);

	const trigger = byField.get(changedField);
	if (!trigger) return null;

	const values: Record<string, string> = {};
	const labels: Record<string, string> = {};
	// Working copies so cascaded lookups see earlier results.
	const mergedData: Record<string, unknown> = { ...data };
	const mergedLabels: Record<string, string> = { ...displayValues };

	// Definitions to evaluate; grows as cascaded fields are discovered.
	const queue: DataLookupDefinition[] = [...trigger.definitions];
	const processed = new Set<string>([changedField]);

	for (let i = 0; i < queue.length; i++) {
		const def = queue[i];
		let results: DataLookupResult[];
		try {
			results = await run({
				definitionSysId: def.sysId,
				table,
				sysId,
				fields: serializeFormFields(mergedData, mergedLabels),
				encodedRecord,
				instance,
			});
		} catch {
			// A failing definition shouldn't abort the rest of the cascade.
			continue;
		}
		for (const r of results) {
			values[r.name] = r.value;
			labels[r.name] = r.displayValue;
			mergedData[r.name] = r.value;
			mergedLabels[r.name] = r.displayValue;
			const dependent = byField.get(r.name);
			if (dependent && !processed.has(r.name)) {
				processed.add(r.name);
				queue.push(...dependent.definitions);
			}
		}
	}

	return Object.keys(values).length ? { values, displayValues: labels } : null;
}
