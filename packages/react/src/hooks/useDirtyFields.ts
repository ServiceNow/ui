/**
 * Incremental dirty tracking: which fields currently differ from a baseline,
 * updated as each change lands rather than re-diffed from scratch.
 *
 *     const dirty = useDirtyFields(initialValues)
 *     dirty.markChanged({ [name]: value })  // as each edit lands
 *     dirty.rebase(loadedValues)            // on load/save — nothing is dirty now
 *
 * `<NowForm>` drives this from `setValue` — the single choke point every
 * edit flows through — so an edit costs one comparison instead of a whole-form
 * walk. Values that reach the form's data by another route (table mode's
 * data-lookup recompute, which writes derived fields straight into the data)
 * are folded in with the same `markChanged`, so they land in `dirtyFields`
 * too.
 *
 * {@link useDirtyCheck} is the whole-object counterpart, for callers with no
 * such choke point (data driven from outside the form).
 */

import { createDirtyTracker } from "@servicenow/ui-sdk";
import { useMemo, useState, useSyncExternalStore } from "react";

export type DirtyFields = {
	/** Whether any field differs from the baseline. */
	isDirty: boolean;
	/** Names of the fields that differ from the baseline. */
	dirtyFields: string[];
	/**
	 * Fold a batch of changed values into the dirty set. Each name is re-checked
	 * against the baseline, so a field edited back to its baseline value clears
	 * instead of staying dirty.
	 */
	markChanged: (changes: Record<string, unknown>) => void;
	/**
	 * Adopt `values` as the new baseline and forget every tracked field — for
	 * "the record as just loaded/saved", where nothing is dirty by definition.
	 */
	rebase: (values: Record<string, unknown>) => void;
};

export function useDirtyFields(
	initialBaseline: Record<string, unknown> = {},
): DirtyFields {
	// The SDK's tracker keeps the baseline outside React state: it's only read
	// while folding in a change, and keeping it there leaves `markChanged` /
	// `rebase` identity-stable, so callers can depend on them from an effect.
	const [tracker] = useState(() => createDirtyTracker(initialBaseline));
	const { isDirty, dirtyFields } = useSyncExternalStore(
		tracker.subscribe,
		tracker.getState,
		tracker.getState,
	);

	return useMemo(
		() => ({
			isDirty,
			dirtyFields,
			markChanged: tracker.markChanged,
			rebase: tracker.rebase,
		}),
		[isDirty, dirtyFields, tracker],
	);
}
