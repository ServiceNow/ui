/**
 * Runtime data-lookup recompute for derived fields.
 *
 * Some fields are computed server-side from others via data-lookup definitions
 * (`dl_definition`) — the classic case is incident `priority`, set from
 * `impact` + `urgency`. When a triggering field changes, the platform POSTs the
 * serialized form to `/api/now/ui/datalookup/{definitionSysId}` and writes the
 * recomputed values back. This hook mirrors that for <NowForm>.
 *
 *     const { recompute } = useDataLookup({ table, sysId, fields, encodedRecord })
 *     const updates = await recompute("impact", nextData, displayValues)
 *     if (updates) { applyValues(updates.values); applyLabels(updates.displayValues) }
 *
 * `recompute` returns every field any lookup returned (value + displayValue),
 * or null when none returned anything. Cascades are followed client-side: if a
 * recomputed field itself drives a lookup, that definition is queued and run too.
 */

import {
	type DataLookupDefinition,
	type DataLookupField,
	runDataLookup,
	serializeFormFields,
} from "@servicenow/ui-sdk";
import { useCallback, useMemo } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type UseDataLookupOptions = {
	/** Table being edited. When absent (schema mode), the hook is inert. */
	table?: string;
	/** Record sys_id. Omit it (or pass `""`) for a new record; the request then sends `-1`. */
	sysId?: string;
	/** Data-lookup field map from the loaded form (`LoadGlideFormResult`). */
	fields?: DataLookupField[];
	/** The record's encoded state (form layout `encodedRecord`). */
	encodedRecord?: string;
};

/** Fields a recompute changed: new raw values and their resolved labels. */
export type DataLookupUpdates = {
	/** Raw value per field name, for every field any lookup returned (changed or not). */
	values: Record<string, string>;
	/** Display value per field name, for the same fields as `values`. */
	displayValues: Record<string, string>;
};

export type UseDataLookupResult = {
	/**
	 * Recompute derived fields after `changedField` changed. Pass the form's
	 * values after the change as `data` and `displayValues`. Resolves to every
	 * field the lookups returned, or `null` when `changedField` drives no lookup,
	 * the hook is inert, or no lookup returned a field. Never rejects: a failed
	 * definition request is skipped.
	 */
	recompute: (
		changedField: string,
		data: Record<string, unknown>,
		displayValues?: Record<string, string>,
	) => Promise<DataLookupUpdates | null>;
};

export function useDataLookup({
	table,
	sysId,
	fields,
	encodedRecord,
}: UseDataLookupOptions): UseDataLookupResult {
	const instance = useInstanceOptions();
	const byField = useMemo(() => {
		const map = new Map<string, DataLookupField>();
		for (const f of fields ?? []) map.set(f.field, f);
		return map;
	}, [fields]);

	const recompute = useCallback(
		async (
			changedField: string,
			data: Record<string, unknown>,
			displayValues: Record<string, string> = {},
		): Promise<DataLookupUpdates | null> => {
			if (!table) return null;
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
				let results: Awaited<ReturnType<typeof runDataLookup>>;
				try {
					results = await runDataLookup({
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

			return Object.keys(values).length
				? { values, displayValues: labels }
				: null;
		},
		[table, sysId, byField, encodedRecord, instance],
	);

	return { recompute };
}
