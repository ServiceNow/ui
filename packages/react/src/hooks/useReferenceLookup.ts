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
	getReferenceQueryParams,
	lookupReferences,
	type ReferenceOption,
	serializeReferenceChanges,
} from "@servicenow/ui-sdk";
import type { JSONSchema7 } from "json-schema";
import { useEffect, useMemo, useRef, useState } from "react";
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

export type UseReferenceLookupResult = {
	/** The current query text. */
	search: string;
	/** Set the query. A blank value clears `options` without a request. */
	setSearch: (value: string) => void;
	/** Matches from the latest settled request. */
	options: ReferenceOption[];
	/** True from a non-blank `setSearch` until the latest request settles. */
	loading: boolean;
	/** The latest request's error message, or `null`. */
	error: string | null;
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
	const [search, setSearch] = useState("");
	const [options, setOptions] = useState<ReferenceOption[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const params = useMemo(() => getReferenceQueryParams(schema), [schema]);
	// Serialize the live form values once per change; a stable string also lets
	// it drive the effect's deps so editing a dependency refetches matches.
	const serializedChanges = useMemo(
		() => serializeReferenceChanges(formData),
		[formData],
	);
	// Bumped on every request so a slow earlier response can't overwrite a
	// newer one (last-write-wins by request id).
	const reqId = useRef(0);

	useEffect(() => {
		const chars = search.trim();
		if (!table || chars === "") {
			setOptions([]);
			setLoading(false);
			setError(null);
			return;
		}

		const id = ++reqId.current;
		setLoading(true);
		const timer = setTimeout(() => {
			lookupReferences({
				table,
				field,
				sysId,
				chars,
				limit,
				params,
				serializedChanges,
				instance,
			})
				.then((opts) => {
					if (id !== reqId.current) return;
					setOptions(opts);
					setError(null);
				})
				.catch((e: unknown) => {
					if (id !== reqId.current) return;
					setOptions([]);
					setError(e instanceof Error ? e.message : String(e));
				})
				.finally(() => {
					if (id === reqId.current) setLoading(false);
				});
		}, debounceMs);

		return () => clearTimeout(timer);
	}, [
		search,
		table,
		field,
		sysId,
		limit,
		params,
		serializedChanges,
		debounceMs,
		instance,
	]);

	return { search, setSearch, options, loading, error };
}
