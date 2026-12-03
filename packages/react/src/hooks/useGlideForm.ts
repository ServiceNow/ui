/**
 * Loads schema + record + layout for a (table, sysId) pair via the
 * `loadGlideForm` core loader and exposes them as React state.
 *
 * Used internally by <NowForm> when the `table` prop is given.
 * Also exported so consumers can drive things manually — useful when they
 * need to transform the schema before passing it on.
 *
 *     const { form, error } = useGlideForm('sys_user', sysId)
 *     const filtered = useMemo(() => trimFields(form?.schema), [form])
 *     <NowForm schema={filtered} ... />
 *
 * Optional `options` mirror the loader's variables — `view`, `query`,
 * `parentTable`, etc. — so consumers can target a specific form view or
 * pass a filter without re-implementing the loader.
 *
 * `form` is `null` while loading. `sysId === null` requests the layout with
 * an empty sys_id; `<NowForm>` passes `"-1"` instead for its create form.
 */

import {
	type LoadGlideFormOptions,
	type LoadGlideFormResult,
	loadGlideForm,
} from "@servicenow/ui-sdk";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type UseGlideFormState = {
	/**
	 * The loaded record. `null` until the first load succeeds, and again while a
	 * new `table`, `sysId` or option loads.
	 */
	form: LoadGlideFormResult | null;
	/** The last load or reload failure's message. */
	error: string | null;
	/**
	 * Re-fetch the record and replace `form` in place. The current `form` stays
	 * visible meanwhile. Never rejects: a failure sets `error`.
	 */
	reload: () => Promise<void>;
};

export function useGlideForm(
	table: string,
	sysId: string | null,
	options?: LoadGlideFormOptions,
): UseGlideFormState {
	const instance = useInstanceOptions();
	const [form, setForm] = useState<LoadGlideFormResult | null>(null);
	const [error, setError] = useState<string | null>(null);

	// Stabilize options-by-content so a new object literal from the caller
	// doesn't refire the effect unless the values actually changed.
	const view = options?.view;
	const query = options?.query;
	const parentTable = options?.parentTable;
	const parentRecordSysId = options?.parentRecordSysId;
	const expandGlideVars = options?.expandGlideVars;
	const skipRelatedListEval = options?.skipRelatedListEval;

	const stableOptions = useMemo<LoadGlideFormOptions>(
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

	useEffect(() => {
		let cancelled = false;
		setForm(null);
		setError(null);
		loadGlideForm(table, sysId ?? undefined, { ...stableOptions, instance })
			.then((f) => {
				if (!cancelled) setForm(f);
			})
			.catch((e: unknown) => {
				if (!cancelled) setError(e instanceof Error ? e.message : String(e));
			});
		return () => {
			cancelled = true;
		};
	}, [table, sysId, stableOptions, instance]);

	const reload = useCallback(async () => {
		try {
			const f = await loadGlideForm(table, sysId ?? undefined, {
				...stableOptions,
				instance,
			});
			setForm(f);
			setError(null);
		} catch (e: unknown) {
			setError(e instanceof Error ? e.message : String(e));
		}
	}, [table, sysId, stableOptions, instance]);

	return { form, error, reload };
}
