/**
 * Loads schema + record + layout for a (table, sysId) pair via the
 * `loadGlideForm` core loader and exposes them as React state.
 *
 * Used internally by <NowForm> when the `table` prop is given.
 * Also exported so consumers can drive things manually — useful when they
 * need to transform the schema before passing it on.
 *
 *     const { form, loading, error } = useGlideForm('sys_user', sysId)
 *     const filtered = useMemo(() => trimFields(form?.schema), [form])
 *     <NowForm schema={filtered} ... />
 *
 * Optional `options` mirror the loader's variables — `view`, `query`,
 * `parentTable`, etc. — so consumers can target a specific form view or
 * pass a filter without re-implementing the loader.
 *
 * `form` is `null` until the first load succeeds. Omit `sysId` (or pass `""`
 * or `"-1"`) to load the table's create form — see `isNewRecord`.
 */

import {
	type LoadGlideFormOptions,
	type LoadGlideFormResult,
	loadGlideForm,
} from "@servicenow/ui-sdk";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

/** The loader options `useGlideForm` passes through: all but `table` and `sysId`. */
export type UseGlideFormOptions = Omit<LoadGlideFormOptions, "table" | "sysId">;

export type UseGlideFormState = {
	/**
	 * The loaded record. `null` until the first load succeeds, and again while a
	 * new `table`, `sysId` or option loads.
	 */
	form: LoadGlideFormResult | null;
	/**
	 * True until the load for the current `table`, `sysId` and options
	 * completes. Also true during each reload.
	 */
	loading: boolean;
	/**
	 * The message of the last failed load for the current `table`, `sysId` and
	 * options. Each load sets `error` to `null` when the load starts.
	 */
	error: string | null;
	/**
	 * Loads the record again and replaces `form`. The current `form` stays
	 * visible during the load. The promise never rejects: a failure sets
	 * `error`.
	 *
	 * In these conditions, `reload` does nothing and resolves:
	 * - The `table`, `sysId` or options changed after you got this `reload`.
	 *   An old `reload` cannot load one record over another record.
	 * - The first load has not started. For example, a child component calls
	 *   `reload` in its mount effect. React runs that effect before the
	 *   effect of the hook.
	 */
	reload: () => Promise<void>;
};

export function useGlideForm(
	table: string,
	sysId?: string,
	options?: UseGlideFormOptions,
): UseGlideFormState {
	const instance = useInstanceOptions();
	const [loaded, setLoaded] = useState<{
		request: object;
		form: LoadGlideFormResult;
	} | null>(null);
	const [status, setStatus] = useState<{
		request: object;
		loading: boolean;
		error: string | null;
	} | null>(null);
	// Bumped by every load, so a slow earlier response can't overwrite a newer one.
	const requestId = useRef(0);
	const activeRequest = useRef<object | null>(null);

	// Stabilize options-by-content so a new object literal from the caller
	// doesn't refire the effect unless the values actually changed.
	const view = options?.view;
	const query = options?.query;
	const parentTable = options?.parentTable;
	const parentRecordSysId = options?.parentRecordSysId;
	const expandGlideVars = options?.expandGlideVars;
	const skipRelatedListEval = options?.skipRelatedListEval;

	const stableOptions = useMemo<UseGlideFormOptions>(
		() => ({
			view,
			query,
			parentTable,
			parentRecordSysId,
			expandGlideVars,
			skipRelatedListEval,
		}),
		[
			view,
			query,
			parentTable,
			parentRecordSysId,
			expandGlideVars,
			skipRelatedListEval,
		],
	);

	const request = useMemo(
		() => ({ table, sysId, ...stableOptions, instance }),
		[table, sysId, stableOptions, instance],
	);

	const reload = useCallback(async () => {
		if (activeRequest.current !== request) return;
		const id = ++requestId.current;
		setStatus({ request, loading: true, error: null });
		let error: string | null = null;
		try {
			const form = await loadGlideForm(request);
			if (id === requestId.current) setLoaded({ request, form });
		} catch (e: unknown) {
			error = e instanceof Error ? e.message : String(e);
		}
		if (id === requestId.current) setStatus({ request, loading: false, error });
	}, [request]);

	useEffect(() => {
		activeRequest.current = request;
		void reload();
		return () => {
			activeRequest.current = null;
			requestId.current++;
		};
	}, [request, reload]);

	const form = loaded?.request === request ? loaded.form : null;
	const { loading, error } =
		status?.request === request ? status : { loading: true, error: null };
	return { form, loading, error, reload };
}
