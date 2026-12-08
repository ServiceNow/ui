/**
 * Debounced reference-field typeahead. Wraps the core `lookupReferences`
 * call with search state, debouncing, stale-response handling, and loading /
 * error flags.
 *
 *     const { search, setSearch, options, loading } =
 *         useReferenceLookup({ table, field: ctx.name, sysId, schema: ctx.schema })
 *
 * A leading `*` in `search` (e.g. `*abel`) is a "contains" search. Without
 * `table`, the hook stays idle.
 */

import {
	createReferenceLookup,
	getReferenceQueryParams,
	lookupReferences,
	type ReferenceLookupState,
	serializeReferenceChanges,
} from "@servicenow/ui-sdk";
import type { JSONSchema7 } from "json-schema";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type UseReferenceLookupOptions = {
	/** Parent record table. When absent, the hook is inert. */
	table?: string;
	/** Reference field name on that table. */
	field: string;
	/** Parent record sys_id, for reference-qualifier context. */
	sysId?: string;
	/** The reference field's JSON Schema. Memoize it: a new object refetches. */
	schema: JSONSchema7;
	/**
	 * The form's live values, so the reference qualifier sees unsaved edits.
	 * Compared by value, so a new object with the same values doesn't refetch.
	 */
	formData?: Record<string, unknown>;
	/** Debounce window in ms. Defaults to 250. */
	debounceMs?: number;
	/** Max rows to fetch. When unset, the server request uses 25. */
	limit?: number;
};

export type UseReferenceLookupResult = ReferenceLookupState & {
	/** Set the query. A blank value clears `options` without a request. */
	setSearch: (value: string) => void;
};

export function useReferenceLookup({
	table,
	field,
	sysId,
	schema,
	formData,
	debounceMs = 250,
	limit,
}: UseReferenceLookupOptions): UseReferenceLookupResult {
	const instance = useInstanceOptions();
	const params = useMemo(() => getReferenceQueryParams(schema), [schema]);
	// Serialized once per change; the controller compares it by value, so
	// editing a dependency refetches matches and nothing else does.
	const serializedChanges = useMemo(
		() => serializeReferenceChanges(formData),
		[formData],
	);
	const inputs = {
		table,
		field,
		sysId,
		params,
		serializedChanges,
		limit,
		debounceMs,
		instance,
		lookup: lookupReferences,
	};

	// The debounce / last-write-wins machinery is the SDK's; this binds it.
	const [lookup] = useState(() => createReferenceLookup(inputs));
	// Every commit: the controller ignores an equal set of inputs.
	useEffect(() => {
		lookup.setInputs(inputs);
	});
	useEffect(() => () => lookup.dispose(), [lookup]);

	const state = useSyncExternalStore(
		lookup.subscribe,
		lookup.getState,
		lookup.getState,
	);
	return { ...state, setSearch: lookup.setSearch };
}
