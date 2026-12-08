/**
 * Loads a page of records for a Glide table via the `loadGlideList` core
 * loader (the `GlideListLayout` GraphQL backend) and exposes them as React
 * state. The Ink mirror of the React adapter's hook.
 *
 * Used internally by <NowList> when the `table` prop is given. Also exported
 * so consumers can drive the fetch themselves and render their own list.
 *
 *     const { records, total, loading, error } = useGlideList('incident', {
 *         fields: ['number', 'short_description', 'state'],
 *         query: 'active=true',
 *         orderBy: 'number',
 *         orderDir: 'desc',
 *         limit: 50,
 *         offset: 0,
 *     })
 *
 * On a refetch (paging / sorting / query change, or calling the returned
 * `refetch`) the previous `records` are kept and `loading` flips true, so the list doesn't blank out between pages.
 * `records` is `null` only until the first response arrives. Options are
 * compared by value, so an inline object won't re-fetch every render.
 *
 * Note: `loadGlideList` requests relative paths against the page's own origin
 * by default. Off-platform, wrap the tree in
 * `<InstanceProvider instance={{ baseUrl, getAuthHeaders }}>` (see the
 * `user-profile-cli` example's `connect()`).
 */

import {
	createListLoader,
	type ListLoaderState,
	type LoadGlideListOptions,
	loadGlideList,
} from "@servicenow/ui-sdk";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useInstanceOptions } from "../components/InstanceProvider";

export type { ListSort } from "@servicenow/ui-sdk";

export type UseGlideListState = ListLoaderState & {
	/** Re-runs the last fetch with the same table and options. */
	refetch: () => void;
};

export function useGlideList(
	table: string,
	options: LoadGlideListOptions = {},
): UseGlideListState {
	const instance = useInstanceOptions();
	// Loading, cancellation and kept-rows-during-refetch are the SDK's.
	const [list] = useState(createListLoader);
	// Every commit: options compare by value, so an inline object literal
	// doesn't re-fetch on every render.
	useEffect(() => {
		list.setInputs({ table, options, instance, load: loadGlideList });
	});
	useEffect(() => () => list.dispose(), [list]);

	const state = useSyncExternalStore(
		list.subscribe,
		list.getState,
		list.getState,
	);
	return { ...state, refetch: list.refetch };
}
