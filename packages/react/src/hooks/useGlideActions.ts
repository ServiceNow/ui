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
import { useCallback, useEffect, useState } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type UseGlideActionsOptions = {
	/** Form view whose action set + ACLs apply. */
	view?: string;
	/** Encoded query, for new-record condition evaluation. */
	query?: string;
	/** The record's encoded state (from the form layout's `encodedRecord`). */
	encodedRecord?: string;
	/**
	 * Skip fetching when false, and set `actions` to `null`. Defaults to true.
	 */
	enabled?: boolean;
};

export type UseGlideActionsState = {
	/**
	 * The action set. `null` before the first response, after a failed first
	 * fetch, and while `enabled` is false. Kept during a refetch.
	 */
	actions: FormActionsResult | null;
	/** True while a fetch is in flight. `false` on the very first render. */
	loading: boolean;
	/** The last fetch failure, as a message string. Cleared when a fetch starts. */
	error: string | null;
	/**
	 * Re-fetch with the current arguments. Never rejects: a failure sets
	 * `error`. When `enabled` is false it sets `actions` to `null` instead.
	 */
	reload: () => Promise<void>;
};

export function useGlideActions(
	table: string,
	sysId: string | null,
	options?: UseGlideActionsOptions,
): UseGlideActionsState {
	const { view, query, encodedRecord, enabled = true } = options ?? {};
	const instance = useInstanceOptions();
	const [actions, setActions] = useState<FormActionsResult | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const load = useCallback(async () => {
		if (!enabled) {
			setActions(null);
			return;
		}
		setLoading(true);
		setError(null);
		try {
			const result = await fetchFormActions({
				table,
				sysId: sysId ?? undefined,
				view,
				query,
				encodedRecord,
				instance,
			});
			setActions(result);
		} catch (e: unknown) {
			setError(e instanceof Error ? e.message : String(e));
		} finally {
			setLoading(false);
		}
	}, [enabled, table, sysId, view, query, encodedRecord, instance]);

	useEffect(() => {
		let cancelled = false;
		if (!enabled) {
			setActions(null);
			return;
		}
		setLoading(true);
		setError(null);
		fetchFormActions({
			table,
			sysId: sysId ?? undefined,
			view,
			query,
			encodedRecord,
			instance,
		})
			.then((result) => {
				if (!cancelled) setActions(result);
			})
			.catch((e: unknown) => {
				if (!cancelled) setError(e instanceof Error ? e.message : String(e));
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [enabled, table, sysId, view, query, encodedRecord, instance]);

	return { actions, loading, error, reload: load };
}
