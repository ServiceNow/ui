/**
 * Loads a page of records for a Glide table via the `loadGlideList` core
 * loader (the `GlideListLayout` GraphQL backend) and exposes them as React
 * state.
 *
 * Used internally by <NowList> when the `table` prop is given. Also
 * exported so consumers can drive the fetch themselves and render their
 * own list.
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
 * `refetch`) the previous `records` are kept and `loading` flips true, so the
 * list doesn't blank out between pages. `records` is `null` only until the
 * first response arrives. Options are compared by value, so an inline object
 * won't re-fetch every render.
 */

import {
	type ListColumn,
	type ListGroup,
	type ListRecord,
	type LoadGlideListOptions,
	loadGlideList,
} from "@servicenow/ui-sdk";
import { useCallback, useEffect, useState } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type ListSort = { field: string; dir: "asc" | "desc" };

export type UseGlideListState = {
	/**
	 * The current page of rows. `null` until the first response. Kept during a
	 * refetch and after a failed refetch.
	 */
	records: ListRecord[] | null;
	/** Total matching rows, or `undefined` when the platform returns no count. */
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
	/** True from the first render until a response settles, and during every refetch. */
	loading: boolean;
	/** The last fetch failure, as a message string. Cleared when a fetch starts. */
	error: string | null;
	/** Re-runs the last fetch with the same table and options. */
	refetch: () => void;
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
	// Bumped by refetch() to re-run the fetch effect without changing table/options.
	const [reloadToken, setReloadToken] = useState(0);
	const refetch = useCallback(() => setReloadToken((t) => t + 1), []);

	// Compare options by value so callers can pass an inline object literal
	// without triggering a fetch on every render.
	const optionsKey = JSON.stringify(options);

	// biome-ignore lint/correctness/useExhaustiveDependencies: reloadToken isn't read here, it's bumped by refetch() to force this effect to re-run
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
	}, [table, optionsKey, reloadToken, instance]);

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
		refetch,
	};
}
