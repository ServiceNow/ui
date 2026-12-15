/**
 * Debounced reference-field typeahead as a framework-free controller: search
 * state, debouncing, stale-response handling and loading / error flags
 * around {@link lookupReferences}.
 */

import type { InstanceOptions } from "../glide/config";
import {
	type LookupReferencesOptions,
	lookupReferences,
	type ReferenceOption,
	type ReferenceQueryParams,
} from "../glide/reference";
import { createStore, errorMessage, type Store } from "../store";

/**
 * What a {@link ReferenceLookup} searches with, besides the typed text.
 *
 * @category Controllers
 */
export type ReferenceLookupInputs = {
	/** Parent record table. When absent, the lookup is inert. */
	table?: string;
	/** Reference field name on that table. */
	field: string;
	/** Parent record sys_id, for reference-qualifier context. */
	sysId?: string;
	/** Query params, from {@link getReferenceQueryParams} on the field schema. */
	params?: ReferenceQueryParams;
	/**
	 * The form's live values, from {@link serializeReferenceChanges}, so the
	 * reference qualifier sees unsaved edits.
	 */
	serializedChanges?: string;
	/** Max rows to fetch. When unset, the server request uses 25. */
	limit?: number;
	/** Debounce window in ms. Defaults to 250. */
	debounceMs?: number;
	/** Target instance. */
	instance?: InstanceOptions;
	/**
	 * Runs one search. Defaults to {@link lookupReferences}; pass your own to
	 * add caching, or to stub the request.
	 */
	lookup?: (options: LookupReferencesOptions) => Promise<ReferenceOption[]>;
};

/**
 * The state of a {@link ReferenceLookup}.
 *
 * @category Controllers
 */
export type ReferenceLookupState = {
	/** The current query text. */
	search: string;
	/** Matches from the latest settled request. */
	options: ReferenceOption[];
	/** True from a non-blank search until the latest request settles. */
	loading: boolean;
	/** The latest request's error message, or `null`. */
	error: string | null;
};

/**
 * A reference-field typeahead. A leading `*` in the search (e.g. `*abel`) is
 * a "contains" search.
 *
 * @category Controllers
 */
export type ReferenceLookup = Store<ReferenceLookupState> & {
	/** Set the query. A blank value clears `options` without a request. */
	setSearch: (value: string) => void;
	/**
	 * Replace the inputs. A change to any of them re-runs a pending search;
	 * an equal set (by value, `instance` and `lookup` by identity) is a no-op.
	 */
	setInputs: (inputs: ReferenceLookupInputs) => void;
	/**
	 * Cancel any pending request. The lookup stays usable: the next
	 * `setInputs` re-runs the current search.
	 */
	dispose: () => void;
};

function sameInputs(a: ReferenceLookupInputs, b: ReferenceLookupInputs) {
	return (
		a.table === b.table &&
		a.field === b.field &&
		a.sysId === b.sysId &&
		a.limit === b.limit &&
		a.debounceMs === b.debounceMs &&
		a.serializedChanges === b.serializedChanges &&
		a.instance === b.instance &&
		a.lookup === b.lookup &&
		JSON.stringify(a.params ?? null) === JSON.stringify(b.params ?? null)
	);
}

/**
 * Create a {@link ReferenceLookup}.
 *
 *     const lookup = createReferenceLookup({
 *         table: "incident", field: "caller_id",
 *         params: getReferenceQueryParams(schema),
 *     })
 *     lookup.subscribe(() => render(lookup.getState()))
 *     lookup.setSearch("abel")
 *
 * @category Controllers
 */
export function createReferenceLookup(
	initialInputs: ReferenceLookupInputs,
): ReferenceLookup {
	let inputs = initialInputs;
	const store = createStore<ReferenceLookupState>({
		search: "",
		options: [],
		loading: false,
		error: null,
	});
	// Bumped on every request so a slow earlier response can't overwrite a
	// newer one (last-write-wins by request id).
	let reqId = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	// Set by `dispose`, so the next `setInputs` (a remount) re-runs the search
	// whose request was just cancelled.
	let disposed = false;

	const patch = (next: Partial<ReferenceLookupState>) =>
		store.setState((s) =>
			(Object.keys(next) as (keyof ReferenceLookupState)[]).every((k) =>
				Object.is(s[k], next[k]),
			)
				? s
				: { ...s, ...next },
		);

	const run = () => {
		if (timer !== undefined) clearTimeout(timer);
		timer = undefined;
		const chars = store.getState().search.trim();
		const { table } = inputs;
		if (!table || chars === "") {
			// Supersede whatever is in flight: its answer is for an old query.
			reqId++;
			patch({ options: [], loading: false, error: null });
			return;
		}
		const id = ++reqId;
		patch({ loading: true });
		const {
			field,
			sysId,
			limit,
			params,
			serializedChanges,
			instance,
			debounceMs = 250,
			lookup = lookupReferences,
		} = inputs;
		timer = setTimeout(() => {
			timer = undefined;
			lookup({
				table,
				field,
				sysId,
				chars,
				limit,
				params,
				serializedChanges,
				instance,
			})
				.then((options) => {
					if (id === reqId) patch({ options, error: null });
				})
				.catch((e: unknown) => {
					if (id === reqId) patch({ options: [], error: errorMessage(e) });
				})
				.finally(() => {
					if (id === reqId) patch({ loading: false });
				});
		}, debounceMs);
	};

	return {
		getState: store.getState,
		subscribe: store.subscribe,
		setSearch(value) {
			if (value === store.getState().search) return;
			patch({ search: value });
			run();
		},
		setInputs(next) {
			if (disposed) {
				disposed = false;
				inputs = next;
				run();
				return;
			}
			if (sameInputs(inputs, next)) {
				inputs = next;
				return;
			}
			inputs = next;
			run();
		},
		dispose() {
			if (timer !== undefined) clearTimeout(timer);
			timer = undefined;
			reqId++;
			disposed = true;
			patch({ loading: false });
		},
	};
}
