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
	createFormLoader,
	type FormLoaderState,
	type LoadGlideFormOptions,
	loadGlideForm,
} from "@servicenow/ui-sdk";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type UseGlideFormState = FormLoaderState & {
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
	// The SDK's loader compares options by value, so a new object literal from
	// the caller doesn't reload unless the values actually changed.
	const [loader] = useState(createFormLoader);
	// The provider's instance wins, as it always has for this hook.
	const { instance: _instance, ...loadOptions } = options ?? {};
	useEffect(() => {
		loader.setInputs({
			table,
			sysId,
			options: loadOptions,
			instance,
			load: loadGlideForm,
		});
	});
	useEffect(() => () => loader.dispose(), [loader]);

	const state = useSyncExternalStore(
		loader.subscribe,
		loader.getState,
		loader.getState,
	);
	return { ...state, reload: loader.reload };
}
