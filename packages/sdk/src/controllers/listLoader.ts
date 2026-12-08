/**
 * A page of a Glide table's records as a framework-free controller, around
 * {@link loadGlideList}: cancellation of superseded loads, keeping the current
 * rows visible during a refetch, and an explicit `refetch`.
 */

import type { InstanceOptions } from "../glide/config";
import {
	type LoadGlideListOptions,
	type LoadGlideListResult,
	loadGlideList,
} from "../glide/list";
import type { ListColumn, ListGroup, ListRecord } from "../glide/types";
import type { ListSort } from "../list/view";
import { createStore, errorMessage, type Store } from "../store";

/**
 * What a {@link ListLoader} loads.
 *
 * @category Controllers
 */
export type ListLoaderInputs = {
	/** Glide table name. */
	table: string;
	/** Paging, sorting, filtering, grouping. Compared by value. */
	options?: Omit<LoadGlideListOptions, "instance">;
	/** Target instance. */
	instance?: InstanceOptions;
	/**
	 * Loads one page. Defaults to {@link loadGlideList}; pass your own to add
	 * caching, or to stub the request.
	 */
	load?: (
		table: string,
		options: LoadGlideListOptions,
	) => Promise<LoadGlideListResult>;
};

/**
 * The state of a {@link ListLoader}.
 *
 * @category Controllers
 */
export type ListLoaderState = {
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
	/** True from the start until a response settles, and during every refetch. */
	loading: boolean;
	/** The last load failure, as a message string. Cleared when a load starts. */
	error: string | null;
};

/**
 * Loads a page of records, re-loading whenever its inputs change.
 *
 * @category Controllers
 */
export type ListLoader = Store<ListLoaderState> & {
	/**
	 * Replace the inputs, loading when they differ from the last load's (or on
	 * the first call). Options compare by value, so an equal object is a no-op.
	 */
	setInputs: (inputs: ListLoaderInputs) => void;
	/** Re-run the last load with the same inputs. */
	refetch: () => void;
	/**
	 * Drop the answer of any load in flight. The next `setInputs` loads again,
	 * whatever its inputs.
	 */
	dispose: () => void;
};

const INITIAL: ListLoaderState = {
	records: null,
	total: undefined,
	columns: [],
	tableLabel: "",
	defaultSort: undefined,
	groups: undefined,
	groupCount: undefined,
	loading: true,
	error: null,
};

function keyOf(inputs: ListLoaderInputs): string {
	return JSON.stringify([inputs.table, inputs.options ?? {}]);
}

/**
 * Create a {@link ListLoader}. Nothing loads until the first `setInputs`, so
 * creating one has no side effects.
 *
 *     const list = createListLoader()
 *     list.subscribe(() => render(list.getState()))
 *     list.setInputs({ table: "incident", options: { limit: 20 } })
 *
 * @category Controllers
 */
export function createListLoader(): ListLoader {
	const store = createStore<ListLoaderState>(INITIAL);
	let inputs: ListLoaderInputs | null = null;
	let key: string | null = null;
	let reqId = 0;

	const run = () => {
		if (!inputs) return;
		const id = ++reqId;
		const { table, instance, load = loadGlideList } = inputs;
		// The value-compared copy, so a caller mutating its options object
		// later can't change a load already in flight.
		const options = (
			JSON.parse(key as string) as [string, LoadGlideListOptions]
		)[1];
		// Keep the current rows visible while the next page/sort loads.
		store.setState((s) =>
			s.loading && s.error === null ? s : { ...s, loading: true, error: null },
		);
		load(table, { ...options, instance })
			.then((result) => {
				if (id !== reqId) return;
				store.setState({
					records: result.records,
					total: result.total,
					columns: result.columns,
					tableLabel: result.tableLabel,
					defaultSort: result.defaultSort,
					groups: result.groups,
					groupCount: result.groupCount,
					loading: false,
					error: null,
				});
			})
			.catch((e: unknown) => {
				if (id !== reqId) return;
				store.setState((s) => ({
					...s,
					loading: false,
					error: errorMessage(e),
				}));
			});
	};

	return {
		getState: store.getState,
		subscribe: store.subscribe,
		setInputs(next) {
			const nextKey = keyOf(next);
			const changed =
				!inputs ||
				nextKey !== key ||
				next.instance !== inputs.instance ||
				next.load !== inputs.load;
			inputs = next;
			key = nextKey;
			if (changed) run();
		},
		refetch: run,
		dispose() {
			reqId++;
			// Forget the inputs, so a later `setInputs` (a remount) loads again
			// instead of waiting on the answer just dropped.
			inputs = null;
		},
	};
}
