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
	type DataLookupField,
	type DataLookupUpdates,
	recomputeDataLookups,
	runDataLookup,
} from "@servicenow/ui-sdk";
import { useCallback } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type { DataLookupUpdates };

export type UseDataLookupOptions = {
	/** Table being edited. When absent (schema mode), the hook is inert. */
	table?: string;
	/** Record sys_id. Omit it for a new record. */
	sysId?: string;
	/** Data-lookup field map from the loaded form (`LoadGlideFormResult`). */
	fields?: DataLookupField[];
	/** The record's encoded state (form layout `encodedRecord`). */
	encodedRecord?: string;
};

export type UseDataLookupResult = {
	/**
	 * Recompute derived fields after `changedField` changed. Pass the form's
	 * values after the change. Resolves to `null` when no lookup returns a
	 * field. Never rejects: the hook skips a failed request.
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
	const recompute = useCallback(
		async (
			changedField: string,
			data: Record<string, unknown>,
			displayValues: Record<string, string> = {},
		): Promise<DataLookupUpdates | null> => {
			if (!table) return null;
			// The cascade itself is the SDK's; this binds it to the form.
			return recomputeDataLookups({
				table,
				sysId,
				fields,
				encodedRecord,
				changedField,
				data,
				displayValues,
				instance,
				run: runDataLookup,
			});
		},
		[table, sysId, fields, encodedRecord, instance],
	);

	return { recompute };
}
