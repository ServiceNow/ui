/**
 * One Glide record as framework-free controllers: load it (with in-place
 * reload), save it (insert or update, reporting partial saves), delete it,
 * and load the UI actions available for it.
 */

import { groupFieldErrors } from "../form/save";
import {
	type DeleteRecordOptions,
	deleteRecord,
	type FieldWriteError,
	type FormActionsResult,
	type FormActionsVariables,
	fetchFormActions,
	type SaveRecordOptions,
	type SaveRecordResult,
	saveRecord,
} from "../glide/api";
import type { InstanceOptions } from "../glide/config";
import { type GlideWriteError, toGlideWriteError } from "../glide/errors";
import {
	type LoadGlideFormOptions,
	type LoadGlideFormResult,
	loadGlideForm,
} from "../glide/load";
import { readSessionMessages } from "../glide/messages";
import { createStore, errorMessage, type Store } from "../store";
import type { ValidationFormMessage } from "../validation/engine";

/* ─── load ─── */

/**
 * What a {@link FormLoader} loads.
 *
 * @category Controllers
 */
export type FormLoaderInputs = {
	/** Glide table name. */
	table: string;
	/**
	 * Record sys_id. `null`/omitted requests the layout with an empty sys_id;
	 * pass `"-1"` for a new record's create layout and defaults.
	 */
	sysId?: string | null;
	/** View, query, parent context… Compared by value. */
	options?: Omit<LoadGlideFormOptions, "instance">;
	/** Target instance. */
	instance?: InstanceOptions;
	/**
	 * Loads the form. Defaults to {@link loadGlideForm}; pass your own to add
	 * caching, or to stub the request.
	 */
	load?: (
		table: string,
		sysId: string | undefined,
		options: LoadGlideFormOptions,
	) => Promise<LoadGlideFormResult>;
};

/**
 * The state of a {@link FormLoader}.
 *
 * @category Controllers
 */
export type FormLoaderState = {
	/**
	 * The loaded record. `null` until the first load succeeds, and again while
	 * new inputs load.
	 */
	form: LoadGlideFormResult | null;
	/** The last load or reload failure's message. */
	error: string | null;
};

/**
 * Loads a record's schema, layout and values, re-loading whenever its inputs
 * change.
 *
 * @category Controllers
 */
export type FormLoader = Store<FormLoaderState> & {
	/** Replace the inputs, loading when they differ (or on the first call). */
	setInputs: (inputs: FormLoaderInputs) => void;
	/**
	 * Re-fetch the record and replace `form` in place; the current `form`
	 * stays meanwhile. Never rejects: a failure sets `error`.
	 */
	reload: () => Promise<void>;
	/** Drop the answer of any load in flight; the next `setInputs` loads again. */
	dispose: () => void;
};

/**
 * Create a {@link FormLoader}. Nothing loads until the first `setInputs`.
 *
 * @category Controllers
 */
export function createFormLoader(): FormLoader {
	const store = createStore<FormLoaderState>({ form: null, error: null });
	let inputs: FormLoaderInputs | null = null;
	let key: string | null = null;
	let reqId = 0;

	const request = (current: FormLoaderInputs) => {
		const { table, sysId, options, instance, load = loadGlideForm } = current;
		return load(table, sysId ?? undefined, { ...options, instance });
	};

	return {
		getState: store.getState,
		subscribe: store.subscribe,
		setInputs(next) {
			const nextKey = JSON.stringify([
				next.table,
				next.sysId ?? null,
				next.options ?? {},
			]);
			const changed =
				!inputs ||
				nextKey !== key ||
				next.instance !== inputs.instance ||
				next.load !== inputs.load;
			inputs = next;
			key = nextKey;
			if (!changed) return;
			const id = ++reqId;
			store.setState({ form: null, error: null });
			request(next)
				.then((form) => {
					if (id === reqId) store.setState({ form, error: null });
				})
				.catch((e: unknown) => {
					if (id === reqId)
						store.setState((s) => ({ ...s, error: errorMessage(e) }));
				});
		},
		async reload() {
			if (!inputs) return;
			const id = ++reqId;
			try {
				const form = await request(inputs);
				if (id === reqId) store.setState({ form, error: null });
			} catch (e: unknown) {
				if (id === reqId)
					store.setState((s) => ({ ...s, error: errorMessage(e) }));
			}
		},
		dispose() {
			reqId++;
			inputs = null;
		},
	};
}

/* ─── save ─── */

/**
 * What a {@link RecordSubmitter} saves to, and how it judges a partial save.
 *
 * @category Controllers
 */
export type RecordSubmitterInputs = {
	/** Glide table name. */
	table: string;
	/** Record sys_id; `""` or `"-1"` inserts a new record. */
	sysId: string;
	/** Target instance. */
	instance?: InstanceOptions;
	/**
	 * Saves one record. Defaults to {@link saveRecord}; pass your own to stub
	 * the request.
	 */
	save?: (
		table: string,
		sysId: string,
		payload: Record<string, unknown>,
		options: SaveRecordOptions,
	) => Promise<SaveRecordResult>;
} & Pick<SaveRecordOptions, "ignoreFields" | "baseline">;

/**
 * A save's status. `"error"` lasts until the next save.
 *
 * @category Controllers
 */
export type SubmitStatus = "idle" | "saving" | "error";

/**
 * The state of a {@link RecordSubmitter}.
 *
 * @category Controllers
 */
export type RecordSubmitterState = {
	status: SubmitStatus;
	/**
	 * The last failure: show `error.message`, branch on `error.kind`, and prefer
	 * `error.serverMessages` when a rule explained the refusal itself.
	 */
	error: GlideWriteError | null;
};

/**
 * The result of a save.
 *
 * @category Controllers
 */
export type SubmitResult = {
	/** The new record's sys_id, on insert. Absent on update. */
	sysId?: string;
	/** `'partial'` when the server didn't keep every submitted value. */
	status: "success" | "partial";
	/** Per-field reasons, keyed by field name, ready to merge into inline errors. */
	fieldErrors: Record<string, string[]>;
	/** The same reasons with their full detail (submitted vs. stored value). */
	fieldWriteErrors: FieldWriteError[];
	/** Stored values for the fields the server changed. */
	serverValues: Record<string, string>;
	/**
	 * What the rules that ran said, via `gs.addInfoMessage`. Not a failure
	 * signal: a rule may narrate a save it allowed.
	 */
	serverMessages: ValidationFormMessage[];
};

/**
 * Saves a record. A save can end three ways: **rejected** (a business rule
 * aborted it or an ACL denied it — `submit` throws and `error` holds the
 * normalized {@link GlideWriteError}), **partial** (written, but the server
 * didn't keep every value — `status: "partial"` with per-field reasons), or
 * **success**.
 *
 * @category Controllers
 */
export type RecordSubmitter = Store<RecordSubmitterState> & {
	/**
	 * Replace the inputs. Takes effect from the next `submit`, and notifies
	 * nobody — safe to call while rendering.
	 */
	setInputs: (inputs: RecordSubmitterInputs) => void;
	/** Insert or update the record. Rejects after setting `error`. */
	submit: (data: Record<string, unknown>) => Promise<SubmitResult>;
};

/**
 * Create a {@link RecordSubmitter}.
 *
 * @category Controllers
 */
export function createRecordSubmitter(
	initialInputs: RecordSubmitterInputs,
): RecordSubmitter {
	let inputs = initialInputs;
	const store = createStore<RecordSubmitterState>({
		status: "idle",
		error: null,
	});
	return {
		getState: store.getState,
		subscribe: store.subscribe,
		setInputs(next) {
			inputs = next;
		},
		async submit(data) {
			store.setState({ status: "saving", error: null });
			const {
				table,
				sysId,
				instance,
				ignoreFields = [],
				baseline,
				save = saveRecord,
			} = inputs;
			try {
				const result = await save(table, sysId, data, {
					ignoreFields,
					...(baseline ? { baseline } : {}),
					instance,
				});
				store.setState({ status: "idle", error: null });
				return {
					...(result.sysId ? { sysId: result.sysId } : {}),
					status: result.status,
					fieldErrors: groupFieldErrors(result.fieldErrors),
					fieldWriteErrors: result.fieldErrors,
					serverValues: result.serverValues,
					serverMessages: result.serverMessages,
				};
			} catch (e: unknown) {
				store.setState({ status: "error", error: toGlideWriteError(e) });
				throw e;
			}
		},
	};
}

/* ─── delete ─── */

/**
 * What a {@link RecordDeleter} deletes.
 *
 * @category Controllers
 */
export type RecordDeleterInputs = {
	table: string;
	sysId: string;
	instance?: InstanceOptions;
	/**
	 * Deletes one record. Defaults to {@link deleteRecord}; pass your own to
	 * stub the request.
	 */
	remove?: (options: DeleteRecordOptions) => Promise<unknown>;
};

/**
 * A delete's status. `"error"` lasts until the next delete.
 *
 * @category Controllers
 */
export type DeleteStatus = "idle" | "deleting" | "error";

/**
 * The state of a {@link RecordDeleter}.
 *
 * @category Controllers
 */
export type RecordDeleterState = {
	status: DeleteStatus;
	/** The last failure, normalized. */
	error: GlideWriteError | null;
};

/**
 * Deletes a record. A business rule can block a delete just as it can block
 * a save, so `error` carries the normalized {@link GlideWriteError}.
 *
 * @category Controllers
 */
export type RecordDeleter = Store<RecordDeleterState> & {
	/** Replace the inputs, from the next `remove` on. Notifies nobody. */
	setInputs: (inputs: RecordDeleterInputs) => void;
	/**
	 * Delete the record. Resolves with what the rules that ran said (`[]` when
	 * they said nothing) — the record is gone, so nothing else carries it.
	 * Rejects after setting `error`.
	 */
	remove: () => Promise<ValidationFormMessage[]>;
};

/**
 * Create a {@link RecordDeleter}.
 *
 * @category Controllers
 */
export function createRecordDeleter(
	initialInputs: RecordDeleterInputs,
): RecordDeleter {
	let inputs = initialInputs;
	const store = createStore<RecordDeleterState>({
		status: "idle",
		error: null,
	});
	return {
		getState: store.getState,
		subscribe: store.subscribe,
		setInputs(next) {
			inputs = next;
		},
		async remove() {
			store.setState({ status: "deleting", error: null });
			const { table, sysId, instance, remove = deleteRecord } = inputs;
			try {
				const body = await remove({ table, sysId, instance });
				store.setState({ status: "idle", error: null });
				return readSessionMessages(body);
			} catch (e: unknown) {
				store.setState({ status: "error", error: toGlideWriteError(e) });
				throw e;
			}
		},
	};
}

/* ─── UI actions ─── */

/**
 * What a {@link FormActionsLoader} loads.
 *
 * @category Controllers
 */
export type FormActionsLoaderInputs = {
	table: string;
	/** Record sys_id; `null`/omitted for none. */
	sysId?: string | null;
	/** Form view whose action set + ACLs apply. */
	view?: string;
	/** Encoded query, for new-record condition evaluation. */
	query?: string;
	/**
	 * The record's encoded state (the form layout's `encodedRecord`). A change
	 * re-loads, so action conditions re-evaluate after a save.
	 */
	encodedRecord?: string;
	/** `false` skips loading and clears `actions`. Defaults to `true`. */
	enabled?: boolean;
	instance?: InstanceOptions;
	/**
	 * Loads the action set. Defaults to {@link fetchFormActions}; pass your own
	 * to stub the request.
	 */
	fetch?: (variables: FormActionsVariables) => Promise<FormActionsResult>;
};

/**
 * The state of a {@link FormActionsLoader}.
 *
 * @category Controllers
 */
export type FormActionsLoaderState = {
	/**
	 * The action set. `null` until the first successful response and while
	 * disabled. Kept during a refetch.
	 */
	actions: FormActionsResult | null;
	/** True while a load is in flight. */
	loading: boolean;
	/** The last failure's message. */
	error: string | null;
};

/**
 * Loads the UI actions available for a record — the condition- and
 * ACL-filtered set the platform form renders.
 *
 * @category Controllers
 */
export type FormActionsLoader = Store<FormActionsLoaderState> & {
	/** Replace the inputs, loading when they differ (or on the first call). */
	setInputs: (inputs: FormActionsLoaderInputs) => void;
	/** Re-load. Never rejects: a failure sets `error`. */
	reload: () => Promise<void>;
	/** Drop the answer of any load in flight; the next `setInputs` loads again. */
	dispose: () => void;
};

/**
 * Create a {@link FormActionsLoader}. Nothing loads until the first
 * `setInputs`.
 *
 * @category Controllers
 */
export function createFormActionsLoader(): FormActionsLoader {
	const store = createStore<FormActionsLoaderState>({
		actions: null,
		loading: false,
		error: null,
	});
	let inputs: FormActionsLoaderInputs | null = null;
	let reqId = 0;

	const same = (a: FormActionsLoaderInputs, b: FormActionsLoaderInputs) =>
		a.table === b.table &&
		(a.sysId ?? null) === (b.sysId ?? null) &&
		a.view === b.view &&
		a.query === b.query &&
		a.encodedRecord === b.encodedRecord &&
		(a.enabled ?? true) === (b.enabled ?? true) &&
		a.instance === b.instance &&
		a.fetch === b.fetch;

	const load = async () => {
		if (!inputs) return;
		const current = inputs;
		const id = ++reqId;
		if (current.enabled === false) {
			store.setState((s) => (s.actions === null ? s : { ...s, actions: null }));
			return;
		}
		store.setState((s) => ({ ...s, loading: true, error: null }));
		const { fetch = fetchFormActions } = current;
		try {
			const actions = await fetch({
				table: current.table,
				sysId: current.sysId ?? undefined,
				view: current.view,
				query: current.query,
				encodedRecord: current.encodedRecord,
				instance: current.instance,
			});
			if (id === reqId)
				store.setState((s) => ({ ...s, actions, loading: false }));
		} catch (e: unknown) {
			if (id === reqId)
				store.setState((s) => ({
					...s,
					error: errorMessage(e),
					loading: false,
				}));
		}
	};

	return {
		getState: store.getState,
		subscribe: store.subscribe,
		setInputs(next) {
			const changed = !inputs || !same(inputs, next);
			inputs = next;
			if (changed) void load();
		},
		reload: load,
		dispose() {
			reqId++;
			inputs = null;
			store.setState((s) => (s.loading ? { ...s, loading: false } : s));
		},
	};
}
