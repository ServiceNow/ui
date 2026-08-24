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
 * `recompute` returns the fields that changed (value + displayValue), or null
 * when the changed field drives no lookup. Cascades are followed server-side
 * round by round: if a recomputed field itself drives a lookup, it's run too.
 */

import {
	type DataLookupDefinition,
	type DataLookupField,
	runDataLookup,
	serializeFormFields,
} from "@servicenow/core-components";
import { useCallback, useMemo } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type UseDataLookupOptions = {
	/** Table being edited. When absent (schema mode), the hook is inert. */
	table?: string;
	/** Record sys_id, or omitted for a new record. */
	sysId?: string;
	/** Data-lookup field map from the loaded form (`LoadGlideFormResult`). */
	fields?: DataLookupField[];
	/** The record's encoded state (form layout `encodedRecord`). */
	encodedRecord?: string;
};

/** Fields a recompute changed: new raw values and their resolved labels. */
export type DataLookupUpdates = {
	values: Record<string, string>;
	displayValues: Record<string, string>;
};

export type UseDataLookupResult = {
	/**
	 * Recompute derived fields after `changedField` changed. `data` /
	 * `displayValues` are the form's current values (post-change). Resolves to
	 * the changed fields, or null when nothing applies.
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
					results = await runDataLookup(
						{
							definitionSysId: def.sysId,
							table,
							sysId,
							fields: serializeFormFields(mergedData, mergedLabels),
							encodedRecord,
						},
						instance,
					);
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
