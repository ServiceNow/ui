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
 * each field changes (see `fieldValuesEqual` below) rather than diffing every
 * field on every render, so this whole-object comparison is really meant for
 * BYO (schema mode) forms driving data from outside `<NowForm>`, or a
 * one-off check (e.g. "did anything change since load?") where there's no
 * single choke point per-field changes flow through.
 *
 * Values are compared per-key: date/times by `canonicalDateTime` (so the
 * platform's `2026-08-18 11:00:00` and a `datetime-local` widget's
 * `2026-08-18T11:00` compare equal), other primitives by `Object.is`, and
 * everything else (arrays, nested objects — e.g. a multi-select's value
 * list) by JSON serialization, so a same-content-different-reference value
 * isn't reported as dirty.
 */

import { canonicalDateTime } from "@servicenow/ui-sdk";
import { useMemo } from "react";

const BARE_TIME = /^\d{2}:\d{2}(:\d{2})?$/;

export type DirtyCheckResult = {
	/** Whether any field differs from the baseline. */
	isDirty: boolean;
	/** Names of fields that differ from the baseline (present on either side). */
	dirtyFields: string[];
};

function sameDateTimeText(a: string, b: string): boolean {
	const canonicalA = canonicalDateTime(a);
	return canonicalA !== undefined && canonicalA === canonicalDateTime(b);
}

// A time input emits `01:30` for `01:30:00`.
function sameTimeText(a: string, b: string): boolean {
	return (
		BARE_TIME.test(a) &&
		BARE_TIME.test(b) &&
		a.padEnd(8, ":00") === b.padEnd(8, ":00")
	);
}

function sameObjectContent(a: unknown, b: unknown): boolean {
	if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
	return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * The comparison for values whose schema is unknown: any two strings that read
 * as the same date-time or time of day are equal.
 */
export function fieldsEqual(a: unknown, b: unknown): boolean {
	if (Object.is(a, b)) return true;
	if (typeof a === "string" && typeof b === "string")
		return sameDateTimeText(a, b) || sameTimeText(a, b);
	return sameObjectContent(a, b);
}

/**
 * The comparison for a field with a known JSON Schema `format`: only a `date`
 * or `date-time` field compares as a date-time, and only a `time` field as a
 * time of day. Any other string must match exactly.
 */
export function fieldValuesEqual(
	a: unknown,
	b: unknown,
	format: string | undefined,
): boolean {
	if (Object.is(a, b)) return true;
	if (typeof a === "string" && typeof b === "string") {
		if (format === "date" || format === "date-time")
			return sameDateTimeText(a, b);
		if (format === "time") return sameTimeText(a, b);
		return false;
	}
	return sameObjectContent(a, b);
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
