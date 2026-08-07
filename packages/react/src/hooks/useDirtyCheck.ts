/**
 * Detects unsaved changes by comparing a form's current values against a
 * baseline snapshot — e.g. to warn a user before they navigate away from a
 * record with pending edits.
 *
 *     const { isDirty, dirtyFields } = useDirtyCheck(initialData, data)
 *
 * `<NowForm>` computes this internally (baseline = the record as
 * loaded/last saved) and exposes it via `useFormActions().isDirty` — most
 * consumers read that instead of calling this directly. Call it yourself when
 * driving a BYO (schema mode) form's data from outside `<NowForm>`, or
 * when building a form without this library at all.
 *
 * Values are compared per-key: primitives by `Object.is`, everything else
 * (arrays, nested objects — e.g. a multi-select's value list) by JSON
 * serialization, so a same-content-different-reference value isn't reported
 * as dirty.
 */

import { useMemo } from "react";

export type DirtyCheckResult = {
	/** Whether any field differs from the baseline. */
	isDirty: boolean;
	/** Names of fields that differ from the baseline (present on either side). */
	dirtyFields: string[];
};

function fieldsEqual(a: unknown, b: unknown): boolean {
	if (Object.is(a, b)) return true;
	if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
	return JSON.stringify(a) === JSON.stringify(b);
}

export function useDirtyCheck(
	baseline: Record<string, unknown>,
	current: Record<string, unknown>,
): DirtyCheckResult {
	return useMemo(() => {
		const names = new Set([...Object.keys(baseline), ...Object.keys(current)]);
		const dirtyFields = Array.from(names).filter(
			(name) => !fieldsEqual(baseline[name], current[name]),
		);
		return { isDirty: dirtyFields.length > 0, dirtyFields };
	}, [baseline, current]);
}
