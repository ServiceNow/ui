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

import type { JSONSchema7 } from "json-schema";
import { useCallback, useMemo, useRef, useState } from "react";
import { fieldValuesEqual } from "./useDirtyCheck";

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

function formatOf(
	schema: JSONSchema7 | undefined,
	name: string,
): string | undefined {
	const property = schema?.properties?.[name];
	return typeof property === "object" ? property.format : undefined;
}

export function useDirtyFields(
	initialBaseline: Record<string, unknown> = {},
	schema?: JSONSchema7,
): DirtyFields {
	// A ref rather than state: the baseline is only ever read while folding in a
	// change, so it doesn't need to drive a render of its own — and it keeps
	// `markChanged`/`rebase` identity-stable, so callers can depend on them from
	// an effect without re-running it every time the dirty set changes.
	const baseline = useRef(initialBaseline);
	const [dirtySet, setDirtySet] = useState<Record<string, true>>({});

	const markChanged = useCallback(
		(changes: Record<string, unknown>) => {
			setDirtySet((prev) => {
				let next: Record<string, true> | null = null;
				for (const [name, value] of Object.entries(changes)) {
					const dirty = !fieldValuesEqual(
						baseline.current[name],
						value,
						formatOf(schema, name),
					);
					// Already tracked the right way round — typing further into a field
					// that's been dirty since the first keystroke lands here, and
					// returning `prev` unchanged keeps it from re-rendering consumers.
					if (dirty === name in prev) continue;
					next ??= { ...prev };
					if (dirty) next[name] = true;
					else delete next[name];
				}
				return next ?? prev;
			});
		},
		[schema],
	);

	const rebase = useCallback((values: Record<string, unknown>) => {
		baseline.current = values;
		// Guarded so a rebase that changes nothing (the common case — a reload of
		// an untouched record) doesn't hand consumers a fresh empty object.
		setDirtySet((prev) => (Object.keys(prev).length > 0 ? {} : prev));
	}, []);

	const dirtyFields = useMemo(() => Object.keys(dirtySet), [dirtySet]);

	return useMemo(
		() => ({
			isDirty: dirtyFields.length > 0,
			dirtyFields,
			markChanged,
			rebase,
		}),
		[dirtyFields, markChanged, rebase],
	);
}
