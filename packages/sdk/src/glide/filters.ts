/**
 * Column-filter model for record lists.
 *
 * This is the single source of truth for what a filter operator *means*, shared
 * by both sides of filtering so an operator behaves identically wherever it runs:
 *
 *   - {@link buildFilterQuery} — encodes filters as a ServiceNow query string,
 *     composed by {@link import('./api').fetchRecordList} for server-side filtering.
 *   - {@link recordMatchesFilters} — the client-side predicate, for lists that
 *     already hold their rows in memory.
 *
 * Adapters (React, …) render the operator catalogue and collect values; the
 * query building and matching live here, not in the UI layer.
 */

import type { ListRecord } from "./types";

/**
 * A column-filter operator. Mirrors the operators offered in a list's header
 * filter row (`is`, `contains`, `is empty`, …). The two `empty` operators are
 * unary — they need no value.
 *
 * @category List API
 */
export type ListFilterOperator =
	| "is"
	| "isnot"
	| "startswith"
	| "endswith"
	| "contains"
	| "notcontains"
	| "isempty"
	| "isnotempty"
	| "in";

/**
 * One column's active filter: an operator and (for non-unary operators) a
 * value. For `in`, `value` is a comma-joined list of raw values (e.g. the
 * choice codes picked from a column's multi-select filter, `"1,2"`).
 *
 * @category List API
 */
export type ListFilter = { operator: ListFilterOperator; value: string };

/**
 * Active filters keyed by field name.
 *
 * @category List API
 */
export type ListFilters = Record<string, ListFilter>;

/**
 * Catalogue entry describing one operator.
 *
 * @category List API
 */
export type ListFilterOperatorDef = {
	value: ListFilterOperator;
	/** Human label for the operator (menu text). */
	label: string;
	/** Encoded-query token placed after the field name (server-side). */
	query: string;
	/** No value input — the operator stands alone (e.g. `is empty`). */
	unary?: boolean;
	/**
	 * Not offered in the operator menu — set programmatically instead. `in`
	 * is driven by a column's choice multi-select (see `NowList`'s
	 * `ColumnFilter`) rather than picked from the operator dropdown, since it
	 * needs a value *list*, not the single text value the menu's other
	 * operators collect.
	 */
	hidden?: boolean;
};

/**
 * Operator catalogue, in menu order. Matches the platform list filter row.
 *
 * @category List API
 */
export const LIST_FILTER_OPERATORS: ListFilterOperatorDef[] = [
	{ value: "is", label: "is", query: "=" },
	{ value: "isnot", label: "is not", query: "!=" },
	{ value: "startswith", label: "starts with", query: "STARTSWITH" },
	{ value: "endswith", label: "ends with", query: "ENDSWITH" },
	{ value: "contains", label: "contains", query: "LIKE" },
	{ value: "notcontains", label: "does not contain", query: "NOT LIKE" },
	{ value: "isempty", label: "is empty", query: "ISEMPTY", unary: true },
	{
		value: "isnotempty",
		label: "is not empty",
		query: "ISNOTEMPTY",
		unary: true,
	},
	{ value: "in", label: "is one of", query: "IN", hidden: true },
];

const OPERATOR_BY_VALUE = new Map(
	LIST_FILTER_OPERATORS.map((op) => [op.value, op]),
);

/**
 * Look up an operator's definition (label / query token / unary).
 *
 * @category List API
 */
export function getListFilterOperator(
	value: ListFilterOperator,
): ListFilterOperatorDef | undefined {
	return OPERATOR_BY_VALUE.get(value);
}

/**
 * The operator a freshly-opened filter defaults to (matches the platform).
 *
 * @category List API
 */
export const DEFAULT_LIST_FILTER_OPERATOR: ListFilterOperator = "contains";

/**
 * A filter counts as "applied" when it can actually narrow the results: a unary
 * operator (`is empty` / `is not empty`) always does; a value operator does only
 * once its value is non-blank. Only applied filters build query clauses or take
 * part in matching.
 *
 * @category List API
 */
export function isListFilterActive(
	filter: ListFilter | undefined,
): filter is ListFilter {
	if (!filter) return false;
	const op = OPERATOR_BY_VALUE.get(filter.operator);
	return !!op && (op.unary === true || filter.value.trim() !== "");
}

/**
 * Encode the applied filters as ServiceNow query clauses joined by `^`, e.g.
 * `short_descriptionLIKEemail^priority=1`. Composed onto the base query so
 * filtering happens server-side alongside sort/group. Inactive (blank-value)
 * filters are skipped. Values are literals: each `^` is escaped as `^^`, so a
 * value can't add clauses of its own. The exception is `^GROUPBY`: the instance
 * still reads it as a clause, and an unknown field after it fails the request.
 *
 * @internal Server-side query-string encoder — see {@link recordMatchesFilters}
 * for the client-side equivalent consumers should reach for.
 */
export function buildFilterQuery(filters: ListFilters): string {
	const clauses: string[] = [];
	for (const field in filters) {
		const filter = filters[field];
		if (!isListFilterActive(filter)) continue;
		const op = OPERATOR_BY_VALUE.get(filter.operator);
		if (!op) continue;
		clauses.push(
			op.unary
				? `${field}${op.query}`
				: `${field}${op.query}${filter.value.replaceAll("^", "^^")}`,
		);
	}
	return clauses.join("^");
}

/**
 * Client-side counterpart of {@link buildFilterQuery}: a row passes when it
 * satisfies every applied filter. Text operators match against both the raw
 * value and the display value (case-insensitive); the `empty` operators test
 * the raw stored value.
 *
 * @category List API
 */
export function recordMatchesFilters(
	record: ListRecord,
	filters: ListFilters,
): boolean {
	for (const field in filters) {
		const filter = filters[field];
		if (!isListFilterActive(filter)) continue;
		const fv = record.fields[field];
		const raw = String(fv?.value ?? "");
		const disp = String(fv?.displayValue ?? raw);
		if (filter.operator === "isempty") {
			if (raw !== "") return false;
			continue;
		}
		if (filter.operator === "isnotempty") {
			if (raw === "") return false;
			continue;
		}
		const needle = filter.value.trim().toLowerCase();
		const haystacks = [raw.toLowerCase(), disp.toLowerCase()];
		let pass: boolean;
		switch (filter.operator) {
			case "is":
				pass = haystacks.some((h) => h === needle);
				break;
			case "isnot":
				pass = haystacks.every((h) => h !== needle);
				break;
			case "startswith":
				pass = haystacks.some((h) => h.startsWith(needle));
				break;
			case "endswith":
				pass = haystacks.some((h) => h.endsWith(needle));
				break;
			case "contains":
				pass = haystacks.some((h) => h.includes(needle));
				break;
			case "notcontains":
				pass = haystacks.every((h) => !h.includes(needle));
				break;
			case "in": {
				const set = filter.value
					.split(",")
					.map((v) => v.trim().toLowerCase())
					.filter(Boolean);
				pass = haystacks.some((h) => set.includes(h));
				break;
			}
			default:
				pass = true;
		}
		if (!pass) return false;
	}
	return true;
}
