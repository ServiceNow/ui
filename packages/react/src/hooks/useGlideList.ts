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
 * `reload`) the previous `records` are kept and `loading` flips true, so the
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
import { useCallback, useEffect, useRef, useState } from "react";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";

export type ListSort = { field: string; dir: "asc" | "desc" };

/** The loader options, all but `table`, plus `onLoadingChange`. */
export type UseGlideListOptions = Omit<LoadGlideListOptions, "table"> & {
	/** Called with `true` when a fetch starts and `false` when it settles. */
	onLoadingChange?: (loading: boolean) => void;
};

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
	appliedSort: ListSort | undefined;
	/** Server-computed group buckets, when the `groupBy` option was set. */
	groups?: ListGroup[];
	/** Total number of groups across all pages (when grouped). */
	groupCount?: number;
	/** True from the first render until a response settles, and during every refetch. */
	loading: boolean;
	/** The last fetch failure, as a message string. Cleared when a fetch starts. */
	error: string | null;
	/**
	 * Re-run the last fetch with the same table and options. Never rejects: a
	 * failure sets `error`.
	 */
	reload: () => Promise<void>;
};

export function useGlideList(
	table: string,
	options: UseGlideListOptions = {},
): UseGlideListState {
	const instance = useInstanceOptions();
	const [records, setRecords] = useState<ListRecord[] | null>(null);
	const [total, setTotal] = useState<number | undefined>(undefined);
	const [columns, setColumns] = useState<ListColumn[]>([]);
	const [tableLabel, setTableLabel] = useState("");
	const [appliedSort, setAppliedSort] = useState<ListSort | undefined>(
		undefined,
	);
	const [groups, setGroups] = useState<ListGroup[] | undefined>(undefined);
	const [groupCount, setGroupCount] = useState<number | undefined>(undefined);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	// Bumped by every fetch, so a slow earlier response can't overwrite a newer one.
	const requestId = useRef(0);
	const onLoadingChangeRef = useRef(options.onLoadingChange);
	onLoadingChangeRef.current = options.onLoadingChange;
	const reportedLoading = useRef(false);
	const reportLoading = useCallback((next: boolean) => {
		if (reportedLoading.current === next) return;
		reportedLoading.current = next;
		onLoadingChangeRef.current?.(next);
	}, []);
	useEffect(() => () => reportLoading(false), [reportLoading]);

	// Compare options by value so callers can pass an inline object literal
	// without triggering a fetch on every render.
	const optionsKey = JSON.stringify(options);
	// The inputs of the latest committed render. `reload` reads them here, so
	// it stays one stable function: a call from a stale closure (e.g. a delete
	// that settles after the user paged) fetches the current page, not the old one.
	const inputs = useRef({ table, optionsKey, instance });

	const reload = useCallback(async () => {
		const { table, optionsKey, instance } = inputs.current;
		const id = ++requestId.current;
		const updateLoading = (next: boolean) => {
			setLoading(next);
			reportLoading(next);
		};
		// Keep the current rows visible while the next page/sort loads.
		updateLoading(true);
		setError(null);
		try {
			const result = await loadGlideList({
				table,
				...(JSON.parse(optionsKey) as UseGlideListOptions),
				instance,
			});
			if (id !== requestId.current) return;
			setRecords(result.records);
			setTotal(result.total);
			setColumns(result.columns);
			setTableLabel(result.tableLabel);
			setAppliedSort(result.appliedSort);
			setGroups(result.groups);
			setGroupCount(result.groupCount);
		} catch (e: unknown) {
			if (id === requestId.current)
				setError(e instanceof Error ? e.message : String(e));
		} finally {
			if (id === requestId.current) updateLoading(false);
		}
	}, [reportLoading]);

	useEffect(() => {
		inputs.current = { table, optionsKey, instance };
		void reload();
		return () => {
			requestId.current++;
		};
	}, [table, optionsKey, instance, reload]);

	return {
		records,
		total,
		columns,
		tableLabel,
		appliedSort,
		groups,
		groupCount,
		loading,
		error,
		reload,
	};
}
