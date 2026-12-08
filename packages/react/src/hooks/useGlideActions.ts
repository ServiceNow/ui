/**
 * Loads the UI actions available for a record — the condition- and ACL-filtered
 * set the platform form renders (Save, Resolve, Delete, …) — via the
 * `fetchFormActions` core call. Used internally by <NowForm> in `table`
 * mode to surface table-specific actions; exposed for consumers who want to
 * render their own action UI.
 *
 *     const { actions } = useGlideActions('incident', sysId, { encodedRecord })
 *     actions?.buttons.map(a => <Button key={a.id}>{a.name}</Button>)
 *
 * Re-fetches whenever `encodedRecord` changes (e.g. after a save), so action
 * conditions re-evaluate against the latest record state.
 */

import {
	createFormActionsLoader,
	type FormActionsLoaderState,
	fetchFormActions,
} from "@servicenow/ui-sdk";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type UseGlideActionsOptions = {
	/** Form view whose action set + ACLs apply. */
	view?: string;
	/** Encoded query, for new-record condition evaluation. */
	query?: string;
	/** The record's encoded state (from the form layout's `encodedRecord`). */
	encodedRecord?: string;
	/**
	 * `false` skips fetching.
	 * @default true
	 */
	enabled?: boolean;
};

export type UseGlideActionsState = FormActionsLoaderState & {
	/** Re-fetch. Never rejects: a failure sets `error`. */
	reload: () => Promise<void>;
};

export function useGlideActions(
	table: string,
	sysId: string | null,
	options?: UseGlideActionsOptions,
): UseGlideActionsState {
	const { view, query, encodedRecord, enabled = true } = options ?? {};
	const instance = useInstanceOptions();
	const [loader] = useState(createFormActionsLoader);
	useEffect(() => {
		loader.setInputs({
			table,
			sysId,
			view,
			query,
			encodedRecord,
			enabled,
			instance,
			fetch: fetchFormActions,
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
