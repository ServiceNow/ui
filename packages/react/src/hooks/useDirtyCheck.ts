/**
 * Detects unsaved changes by comparing a form's current values against a
 * baseline snapshot — e.g. to warn a user before they navigate away from a
 * record with pending edits.
 *
 *     const { isDirty, dirtyFields } = useDirtyCheck(initialData, data)
 *
 * `<NowForm>` exposes the same result shape via `useFormDirty().
 * isDirty`/`dirtyFields` — most consumers read that instead of calling this
 * directly. Internally it tracks dirty fields incrementally at the point
 * each field changes (see `useDirtyFields`) rather than diffing every
 * field on every render, so this whole-object comparison is really meant for
 * BYO (schema mode) forms driving data from outside `<NowForm>`, or a
 * one-off check (e.g. "did anything change since load?") where there's no
 * single choke point per-field changes flow through.
 *
 * Values are compared per-key by the SDK's `fieldsEqual`: date/times by `canonicalDateTime` (so the
 * platform's `2026-08-18 11:00:00` and a `datetime-local` widget's
 * `2026-08-18T11:00` compare equal), other primitives by `Object.is`, and
 * everything else (arrays, nested objects — e.g. a multi-select's value
 * list) by JSON serialization, so a same-content-different-reference value
 * isn't reported as dirty.
 */

import { diffFields } from "@servicenow/ui-sdk";
import { useMemo } from "react";

export type DirtyCheckResult = {
	/** Whether any field differs from the baseline. */
	isDirty: boolean;
	/** Names of fields that differ from the baseline (present on either side). */
	dirtyFields: string[];
};

export function useDirtyCheck(
	baseline: Record<string, unknown>,
	current: Record<string, unknown>,
): DirtyCheckResult {
	return useMemo(() => {
		const dirtyFields = diffFields(baseline, current);
		return { isDirty: dirtyFields.length > 0, dirtyFields };
	}, [baseline, current]);
}
