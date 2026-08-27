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
 * On a refetch (paging / sorting / query change) the previous `records` are
 * kept and `loading` flips true, so the list doesn't blank out between pages.
 * `records` is `null` only until the first response arrives. Options are
 * compared by value, so an inline object won't re-fetch every render.
 *
 * Note: `loadGlideList` requests relative paths against the page's own origin
 * by default. Off-platform, point it at the instance with
 * `configureInstance({ baseUrl, getAuthHeaders })`, or replace the transport
 * with `setHttpClient` (see the `user-profile-cli` example's `connect()`).
 */

import {
	type ListColumn,
	type ListGroup,
	type ListRecord,
	type LoadGlideListOptions,
	loadGlideList,
} from "@servicenow/core-components";
import { useEffect, useState } from "react";
import { useInstanceOptions } from "../components/InstanceProvider";

export type ListSort = { field: string; dir: "asc" | "desc" };

export type UseGlideListState = {
	records: ListRecord[] | null;
	total: number | undefined;
	/** Column metadata from the resolved list layout. */
	columns: ListColumn[];
	/** The table's label (e.g. "Incident"). */
	tableLabel: string;
	/** The sort the platform applied (its default when none was requested). */
	defaultSort: ListSort | undefined;
	/** Server-computed group buckets, when the `groupBy` option was set. */
	groups?: ListGroup[];
	/** Total number of groups across all pages (when grouped). */
	groupCount?: number;
	loading: boolean;
	error: string | null;
};

export function useGlideList(
	table: string,
	options: LoadGlideListOptions = {},
): UseGlideListState {
	const instance = useInstanceOptions();
	const [records, setRecords] = useState<ListRecord[] | null>(null);
	const [total, setTotal] = useState<number | undefined>(undefined);
	const [columns, setColumns] = useState<ListColumn[]>([]);
	const [tableLabel, setTableLabel] = useState("");
	const [defaultSort, setDefaultSort] = useState<ListSort | undefined>(
		undefined,
	);
	const [groups, setGroups] = useState<ListGroup[] | undefined>(undefined);
	const [groupCount, setGroupCount] = useState<number | undefined>(undefined);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Compare options by value so callers can pass an inline object literal
	// without triggering a fetch on every render.
	const optionsKey = JSON.stringify(options);

	useEffect(() => {
		let cancelled = false;
		// Keep the current rows visible while the next page/sort loads.
		setLoading(true);
		setError(null);
		loadGlideList(table, {
			...(JSON.parse(optionsKey) as LoadGlideListOptions),
			instance,
		})
			.then((result) => {
				if (cancelled) return;
				setRecords(result.records);
				setTotal(result.total);
				setColumns(result.columns);
				setTableLabel(result.tableLabel);
				setDefaultSort(result.defaultSort);
				setGroups(result.groups);
				setGroupCount(result.groupCount);
				setLoading(false);
			})
			.catch((e: unknown) => {
				if (cancelled) return;
				setError(e instanceof Error ? e.message : String(e));
				setLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [table, optionsKey, instance]);

	return {
		records,
		total,
		columns,
		tableLabel,
		defaultSort,
		groups,
		groupCount,
		loading,
		error,
	};
}
