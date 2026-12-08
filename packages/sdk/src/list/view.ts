/**
 * List view model shared by every adapter's list: grouping, paging, sorting,
 * filter maps, column resolution and cell text. Pure functions over the
 * records and layout {@link loadGlideList} returns — no rendering.
 */

import {
	isListFilterActive,
	type ListFilter,
	type ListFilters,
} from "../glide/filters";
import type { ChoiceDataOption, ListColumn, ListRecord } from "../glide/types";

/**
 * A sort: one field, one direction.
 *
 * @category List Model
 */
export type ListSort = { field: string; dir: "asc" | "desc" };

/**
 * The label a group of blank values gets.
 *
 * @category List Model
 */
export const EMPTY_GROUP_LABEL = "(empty)";

/**
 * A run of records sharing the same grouped-field value.
 *
 * @category List Model
 */
export type RecordGroup = {
	/** The raw field value — a stable key, even when the label is empty. */
	key: string;
	/** The field's display value, or {@link EMPTY_GROUP_LABEL} when blank. */
	label: string;
	/** Total in the group, when known (server-side grouping). */
	count?: number;
	records: ListRecord[];
};

/**
 * Bucket records by a field's value, preserving first-seen order so groups
 * follow the active sort. Rows sharing a value are collected into one group
 * even when they aren't adjacent.
 *
 * @category List Model
 */
export function groupRecords(
	records: readonly ListRecord[],
	field: string,
): RecordGroup[] {
	const groups: RecordGroup[] = [];
	const byKey = new Map<string, RecordGroup>();
	for (const record of records) {
		const fv = record.fields[field];
		const key = fv?.value ?? "";
		let group = byKey.get(key);
		if (!group) {
			group = {
				key,
				label: (fv && (fv.displayValue || fv.value)) || EMPTY_GROUP_LABEL,
				records: [],
			};
			byKey.set(key, group);
			groups.push(group);
		}
		group.records.push(record);
	}
	return groups;
}

/**
 * Page-number items with ellipsis gaps: every page when there are 7 or
 * fewer, otherwise the first, the last, the current page and its
 * neighbours, with `"gap"` markers between. Indices are 0-based.
 *
 * @category List Model
 */
export function pageItems(
	current: number,
	totalPages: number,
): (number | "gap")[] {
	// A plain loop rather than `Array.from({ length }, …)`: ServiceNow classic
	// UI pages load Prototype.js, whose non-spec `Array.from` ignores the map
	// function and would yield `[undefined, …]` (→ NaN page numbers).
	if (totalPages <= 7) {
		const all: (number | "gap")[] = [];
		for (let i = 0; i < totalPages; i++) all.push(i);
		return all;
	}
	const first = 0;
	const last = totalPages - 1;
	const lo = Math.max(first + 1, current - 1);
	const hi = Math.min(last - 1, current + 1);
	const items: (number | "gap")[] = [first];
	if (lo > first + 1) items.push("gap");
	for (let i = lo; i <= hi; i++) items.push(i);
	if (hi < last - 1) items.push("gap");
	items.push(last);
	return items;
}

/**
 * The screen-reader status line for a list: `"Loading…"`, `"0 records"`,
 * `"12 records"` or `"12 of 340 records"`.
 *
 * @category List Model
 */
export function listStatusText(
	records: readonly ListRecord[] | null,
	total: number | undefined,
): string {
	if (records === null) return "Loading…";
	if (records.length === 0) return "0 records";
	return total != null
		? `${records.length} of ${total} records`
		: `${records.length} records`;
}

/**
 * Count the applied filters in a filter map.
 *
 * @category List Model
 */
export function activeFilterCount(filters: ListFilters | undefined): number {
	if (!filters) return 0;
	let count = 0;
	for (const key in filters) if (isListFilterActive(filters[key])) count++;
	return count;
}

/**
 * A copy of `filters` with `field`'s filter set — or removed, for `null`.
 *
 * @category List Model
 */
export function setListFilter(
	filters: ListFilters,
	field: string,
	filter: ListFilter | null,
): ListFilters {
	const next = { ...filters };
	if (filter === null) delete next[field];
	else next[field] = filter;
	return next;
}

/**
 * The sort after the user picks `field`: the same field flips direction, a
 * different one starts ascending. Pass the sort the toggle is relative to —
 * the explicit one, or (to toggle off the platform's default order) the
 * effective one.
 *
 * @category List Model
 */
export function nextSort(
	current: ListSort | null | undefined,
	field: string,
): ListSort {
	return current && current.field === field
		? { field, dir: current.dir === "asc" ? "desc" : "asc" }
		: { field, dir: "asc" };
}

/**
 * The fields of the first record, minus `sys_id` — the columns to show when
 * none were declared.
 *
 * @category List Model
 */
export function inferColumnFields(records: readonly ListRecord[]): string[] {
	const first = records[0];
	if (!first) return [];
	return Object.keys(first.fields).filter((field) => field !== "sys_id");
}

/**
 * A cell's text: the display value (falling back to the raw value), or the
 * raw value when `raw` is set. Empty when the record lacks the field.
 *
 * @category List Model
 */
export function cellText(
	record: ListRecord,
	field: string,
	raw = false,
): string {
	const fv = record.fields[field];
	if (!fv) return "";
	return raw ? fv.value : fv.displayValue || fv.value;
}

/**
 * A string label for a column, for accessible names: its `label` when that
 * is a non-empty string, else its field.
 *
 * @category List Model
 */
export function columnLabelText(col: {
	field: string;
	label?: unknown;
}): string {
	return typeof col.label === "string" && col.label ? col.label : col.field;
}

/**
 * The column metadata {@link mergeListColumns} fills in from the layout.
 *
 * @category List Model
 */
export type ListColumnMeta = {
	label?: unknown;
	sortable?: boolean;
	groupable?: boolean;
	internalType?: string;
	isChoice?: boolean;
};

/**
 * Resolve the columns a list renders from what the consumer declared, what
 * the user personalized, and the layout the platform returned.
 *
 * - `personalized` (a saved field selection) picks which columns render and
 *   in what order, keeping a declared column's definition when there is one.
 * - Otherwise `declared` columns render in their own order.
 * - Each is filled from the layout: `label`, `sortable` and `groupable` when
 *   the column leaves them unset, and the layout's `internalType`/`isChoice`.
 * - With neither, the layout's own columns render. `undefined` when there is
 *   nothing to render from.
 *
 * @category List Model
 */
export function mergeListColumns<T extends { field: string } & ListColumnMeta>(
	declared: readonly T[] | undefined,
	layout: readonly ListColumn[],
	personalized?: readonly string[] | null,
): T[] | undefined {
	const layoutByField = new Map(layout.map((c) => [c.name, c]));
	const declaredByField = new Map((declared ?? []).map((c) => [c.field, c]));
	const base = personalized
		? personalized.map(
				(field) => declaredByField.get(field) ?? ({ field } as T),
			)
		: declared;
	if (base?.length) {
		return base.map((col) => {
			const meta = layoutByField.get(col.field);
			if (!meta) return col;
			return {
				...col,
				label: col.label ?? meta.label,
				sortable: col.sortable ?? meta.sortable,
				groupable: col.groupable ?? meta.groupable,
				internalType: meta.internalType,
				isChoice: meta.isChoice,
			};
		});
	}
	if (!layout.length) return undefined;
	return layout.map(
		(c) =>
			({
				field: c.name,
				label: c.label,
				sortable: c.sortable,
				groupable: c.groupable,
				internalType: c.internalType,
				isChoice: c.isChoice,
			}) as T,
	);
}

/**
 * The fields of a column selection the platform can persist: those in
 * `realFields` (the table's actual fields), dropping render-only columns such
 * as an "actions" column. All of them when `realFields` is unknown.
 *
 * @category List Model
 */
export function persistableColumnFields(
	fields: readonly string[],
	realFields: ReadonlySet<string> | null,
): string[] {
	return realFields ? fields.filter((f) => realFields.has(f)) : [...fields];
}

/**
 * Learn the platform's groups-per-page window. Grouped results page by a
 * fixed server-side window independent of the request `limit` (which caps
 * rows within each group), and it isn't reported directly — so it's read off
 * the first page that has more groups to come. Returns the known window, the
 * newly learned one, or `null` while still unknown.
 *
 * @category List Model
 */
export function learnGroupWindow(
	known: number | null,
	groupsOnPage: number | undefined,
	groupCount: number | undefined,
): number | null {
	if (known != null) return known;
	if (groupsOnPage != null && groupCount != null && groupCount > groupsOnPage)
		return groupsOnPage;
	return null;
}

/**
 * Inputs for {@link listPageStats}.
 *
 * @category List Model
 */
export type ListPageInput = {
	/** Records per page (rows per group, while grouped). */
	pageSize: number;
	/** Records on this page. */
	recordCount: number;
	/** Total matching records, when known. */
	total?: number;
	/** Set while grouped: the groups on this page, their total, the window. */
	grouped?: {
		groupsOnPage: number | undefined;
		groupCount: number | undefined;
		groupWindow: number | null;
	};
};

/**
 * What a pager shows and steps by. Ungrouped it counts records and steps by
 * `pageSize`. Grouped it counts groups and steps by the server's group
 * window (falling back to this page's group count before the window is
 * learned — on the first page, that is the window).
 *
 * @category List Model
 */
export function listPageStats(input: ListPageInput): {
	pageStep: number;
	count: number;
	total: number | undefined;
} {
	const { grouped } = input;
	if (!grouped)
		return {
			pageStep: input.pageSize,
			count: input.recordCount,
			total: input.total,
		};
	return {
		pageStep: grouped.groupWindow ?? grouped.groupsOnPage ?? 1,
		count: grouped.groupsOnPage ?? 0,
		total: grouped.groupCount,
	};
}

/**
 * Move every `field in moving` up (or down) past its nearest neighbor still
 * visible in `visibleFields` (the fields a search hasn't hidden, in their
 * current relative order) — in one pass, so a contiguous moving block travels
 * together. Each swap physically relocates the moving field to sit next to
 * that neighbor in `fullOrder`, not just logically past it, so any hidden
 * fields in between shift out of the way instead of staying wedged between
 * the two. Returns the new full order.
 *
 * @category List Model
 */
export function reorderVisible(
	fullOrder: readonly string[],
	visibleFields: readonly string[],
	moving: ReadonlySet<string>,
	direction: "up" | "down",
): string[] {
	const next = [...fullOrder];
	const visible = [...visibleFields];

	function moveNextTo(field: string, anchor: string, after: boolean) {
		next.splice(next.indexOf(field), 1);
		const anchorIndex = next.indexOf(anchor);
		next.splice(after ? anchorIndex + 1 : anchorIndex, 0, field);
	}

	if (direction === "up") {
		for (let i = 1; i < visible.length; i++) {
			if (moving.has(visible[i]) && !moving.has(visible[i - 1])) {
				moveNextTo(visible[i], visible[i - 1], false);
				[visible[i - 1], visible[i]] = [visible[i], visible[i - 1]];
			}
		}
	} else {
		for (let i = visible.length - 2; i >= 0; i--) {
			if (moving.has(visible[i]) && !moving.has(visible[i + 1])) {
				moveNextTo(visible[i], visible[i + 1], true);
				[visible[i], visible[i + 1]] = [visible[i + 1], visible[i]];
			}
		}
	}
	return next;
}

/**
 * The options a choice-backed column filter can offer: every real value,
 * without the platform's blank "-- None --" placeholder (the unary `is empty`
 * / `is not empty` operators already cover blank). `null` when nothing is
 * left — the column then filters as plain text instead.
 *
 * @category List Model
 */
export function filterChoiceOptions(
	options: readonly ChoiceDataOption[] | undefined,
): ChoiceDataOption[] | null {
	const real = (options ?? []).filter((c) => c.value !== "");
	return real.length > 0 ? real : null;
}
