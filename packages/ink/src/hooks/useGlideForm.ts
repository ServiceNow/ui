/**
 * Loads a Glide form (schema + UI layout + record values + display values)
 * for a (table, sysId) pair via the core `loadGlideForm` GraphQL call.
 * Same contract as the React adapter's hook — both bind the SDK's
 * `createFormLoader` — including the optional `options` (`view`, `query`, …).
 *
 * Note: `loadGlideForm` relies on `sn-http-request`, which only resolves
 * inside a ServiceNow runtime. A plain-Node CLI won't have that backend, so
 * table mode is for Ink UIs hosted on-platform (or wrapped in an
 * `<InstanceProvider>`); offline CLIs use schema mode.
 */

import {
	createFormLoader,
	type FormLoaderState,
	type LoadGlideFormOptions,
	loadGlideForm,
} from "@servicenow/ui-sdk";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useInstanceOptions } from "../components/InstanceProvider";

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
