/**
 * Dirty tracking: which fields differ from a baseline. The comparison rule,
 * a whole-object diff, and an incremental tracker that re-checks only the
 * fields that just changed — one definition so every adapter (and every path
 * within one) agrees about what counts as "changed".
 */

import { canonicalDateTime } from "../glide/api";
import { createStore, type Store } from "../store";

/**
 * The dirty-comparison rule. Date/times compare by `canonicalDateTime` (so the
 * platform's `2026-08-18 11:00:00` and a `datetime-local` widget's
 * `2026-08-18T11:00` are equal), other primitives by `Object.is`, and
 * everything else (arrays, nested objects — e.g. a multi-select's value list)
 * by JSON serialization, so a same-content-different-reference value isn't
 * reported as dirty.
 *
 * @category Form Model
 */
export function fieldsEqual(a: unknown, b: unknown): boolean {
	if (Object.is(a, b)) return true;
	if (typeof a === "string" && typeof b === "string") {
		const canonicalA = canonicalDateTime(a);
		if (canonicalA !== undefined && canonicalA === canonicalDateTime(b))
			return true;
	}
	if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
	return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Names of the fields that differ between `baseline` and `current` (a key
 * present on either side counts), per {@link fieldsEqual}.
 *
 * @category Form Model
 */
export function diffFields(
	baseline: Record<string, unknown>,
	current: Record<string, unknown>,
): string[] {
	const names = new Set([...Object.keys(baseline), ...Object.keys(current)]);
	return Array.from(names).filter(
		(name) => !fieldsEqual(baseline[name], current[name]),
	);
}

/**
 * A set of dirty field names, as a record so it's cheap to copy.
 *
 * @category Form Model
 */
export type DirtySet = Readonly<Record<string, true>>;

/**
 * Fold a batch of changed values into a dirty set. Each name is re-checked
 * against the baseline, so a field edited back to its baseline value clears
 * instead of staying dirty. Returns `prev` itself when nothing flipped, so an
 * identity check tells whether anything changed.
 *
 * @category Form Model
 */
export function applyDirtyChanges(
	prev: DirtySet,
	baseline: Record<string, unknown>,
	changes: Record<string, unknown>,
): DirtySet {
	let next: Record<string, true> | null = null;
	for (const [name, value] of Object.entries(changes)) {
		const dirty = !fieldsEqual(baseline[name], value);
		// Already tracked the right way round — typing further into a field
		// that's been dirty since the first keystroke lands here.
		if (dirty === name in prev) continue;
		next ??= { ...prev };
		if (dirty) next[name] = true;
		else delete next[name];
	}
	return next ?? prev;
}

/**
 * The state of a {@link DirtyTracker}.
 *
 * @category Form Model
 */
export type DirtyState = {
	/** Whether any field differs from the baseline. */
	isDirty: boolean;
	/** Names of the fields that differ from the baseline. */
	dirtyFields: string[];
};

/**
 * Incremental dirty tracking, updated as each change lands rather than
 * re-diffed from scratch.
 *
 * @category Form Model
 */
export type DirtyTracker = Store<DirtyState> & {
	/** Fold a batch of changed values into the dirty set. */
	markChanged: (changes: Record<string, unknown>) => void;
	/**
	 * Adopt `values` as the new baseline and forget every tracked field — for
	 * "the record as just loaded/saved", where nothing is dirty by definition.
	 */
	rebase: (values: Record<string, unknown>) => void;
};

const CLEAN: DirtyState = { isDirty: false, dirtyFields: [] };

/**
 * Create a {@link DirtyTracker} whose baseline starts as `baseline`.
 *
 *     const dirty = createDirtyTracker(loaded)
 *     dirty.markChanged({ [name]: value })  // as each edit lands
 *     dirty.rebase(saved)                   // nothing is dirty now
 *
 * @category Form Model
 */
export function createDirtyTracker(
	baseline: Record<string, unknown> = {},
): DirtyTracker {
	let base = baseline;
	let set: DirtySet = {};
	const store = createStore<DirtyState>(CLEAN);
	const publishSet = (next: DirtySet) => {
		if (next === set) return;
		set = next;
		const dirtyFields = Object.keys(next);
		store.setState(
			dirtyFields.length === 0 ? CLEAN : { isDirty: true, dirtyFields },
		);
	};
	return {
		getState: store.getState,
		subscribe: store.subscribe,
		markChanged: (changes) => publishSet(applyDirtyChanges(set, base, changes)),
		rebase(values) {
			base = values;
			// Guarded so a rebase that changes nothing (a reload of an untouched
			// record) doesn't notify.
			if (Object.keys(set).length > 0) publishSet({});
		},
	};
}
