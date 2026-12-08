/**
 * Debounced reference-field typeahead. Wraps the core `lookupReferences`
 * call with search state, debouncing, in-flight cancellation, and loading /
 * error flags. Identical to the React adapter's hook — it's plain React, no
 * DOM — so the two renderers behave the same against the server.
 *
 * The typed `search` is forwarded verbatim, so ServiceNow's wildcard
 * semantics apply: a leading `*` (e.g. `*abel`) is a "contains" search. When
 * `table` is absent (schema mode, no Glide backing) the hook stays idle.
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
import { useInstanceOptions } from "../components/InstanceProvider";

export type UseReferenceLookupOptions = {
	/** Parent record table. When absent, the hook is inert. */
	table?: string;
	/** Reference field name on that table. */
	field: string;
	/** Parent record sys_id, for reference-qualifier context. */
	sysId?: string;
	/** Field JSON Schema — source of target table + query params. */
	schema: JSONSchema7;
	/**
	 * The form's live field values. Sent to the server as `serializedChanges`
	 * so the field's reference qualifier is evaluated against unsaved edits —
	 * e.g. a department lookup reflects a company picked moments ago, without
	 * saving the record first.
	 */
	formData?: Record<string, unknown>;
	/** Debounce window in ms. Defaults to 250. */
	debounceMs?: number;
	/** Max rows to fetch. Defaults to 25. */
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
