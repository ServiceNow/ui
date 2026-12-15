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

import { type FormActionsResult, fetchFormActions } from "@servicenow/ui-sdk";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

export type UseGlideActionsState = {
	/**
	 * The action set. `null` until the first successful response and while
	 * `enabled` is false. Kept during a refetch.
	 */
	actions: FormActionsResult | null;
	/**
	 * True from the first render until a fetch settles, and during every
	 * refetch. False while `enabled` is false.
	 */
	loading: boolean;
	/** The last fetch failure's message. Cleared when a fetch starts. */
	error: string | null;
	/**
	 * Fetches the actions again. The promise never rejects: a failure sets
	 * `error`.
	 *
	 * In these conditions, `reload` does nothing and resolves:
	 * - An argument changed after you got this `reload`. The arguments include
	 *   `encodedRecord` and `enabled`.
	 * - The first fetch has not started.
	 */
	reload: () => Promise<void>;
};

export function useGlideActions(
	table: string,
	sysId?: string,
	options?: UseGlideActionsOptions,
): UseGlideActionsState {
	const { view, query, encodedRecord, enabled = true } = options ?? {};
	const instance = useInstanceOptions();
	const [actions, setActions] = useState<FormActionsResult | null>(null);
	const [loading, setLoading] = useState(enabled);
	const [error, setError] = useState<string | null>(null);
	// Bumped by every fetch, so a slow earlier response can't overwrite a newer one.
	const requestId = useRef(0);
	const activeRequest = useRef<object | null>(null);

	const request = useMemo(
		() => ({ table, sysId, view, query, encodedRecord, enabled, instance }),
		[table, sysId, view, query, encodedRecord, enabled, instance],
	);

	const reload = useCallback(async () => {
		if (activeRequest.current !== request) return;
		const id = ++requestId.current;
		if (!enabled) {
			setActions(null);
			setLoading(false);
			return;
		}
		setLoading(true);
		setError(null);
		try {
			const result = await fetchFormActions(request);
			if (id === requestId.current) setActions(result);
		} catch (e: unknown) {
			if (id === requestId.current)
				setError(e instanceof Error ? e.message : String(e));
		} finally {
			if (id === requestId.current) setLoading(false);
		}
	}, [enabled, request]);

	useEffect(() => {
		activeRequest.current = request;
		void reload();
		return () => {
			activeRequest.current = null;
			requestId.current++;
		};
	}, [request, reload]);

	return { actions, loading, error, reload };
}
