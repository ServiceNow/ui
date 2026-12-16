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
	| "in"
	| "on"
	| "noton"
	| "before"
	| "after"
	| "between";

/**
 * One column's active filter: an operator and (for non-unary operators) a
 * value. For `in`, `value` is a comma-joined list of raw values (e.g. the
 * choice codes picked from a column's multi-select filter, `"1,2"`). For a
 * date operator it's a `YYYY-MM-DD` date, and for `between` two of them
 * joined by a comma (`"2026-12-01,2026-12-16"`).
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
	/**
	 * Takes a `YYYY-MM-DD` date (two for `between`) and is offered only for
	 * date columns. Matches whole days in the user's time zone.
	 */
	date?: boolean;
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
	{ value: "on", label: "on", query: "ON", date: true },
	{ value: "noton", label: "not on", query: "NOTON", date: true },
	{ value: "before", label: "before", query: "<", date: true },
	{ value: "after", label: "after", query: ">", date: true },
	{ value: "between", label: "between", query: "BETWEEN", date: true },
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

// Platform operator codes (the `opdef` keys in the classic condition builder)
// that this catalogue can send. The rest are skipped until it supports them.
const OPERATOR_BY_PLATFORM_CODE: Record<string, ListFilterOperator> = {
	eq: "is",
	nteq: "isnot",
	stwt: "startswith",
	enwt: "endswith",
	lk: "contains",
	ntlk: "notcontains",
	em: "isempty",
	ntem: "isnotempty",
	on: "on",
	nton: "noton",
	bf: "before",
	af: "after",
	btw: "between",
};

const INTEGER =
	"eq,nteq,em,ntem,lt,gt,lteq,gteq,btw,any,fvc,fvf,fvt,saas,nsas,gtfd,ltfd,gteqfd,lteqfd";
const STRING =
	"stwt,enwt,lk,ntlk,eq,nteq,em,ntem,mpat,mreg,any,inna,es,fvc,fvf,fvt,lteq,gteq,btw,saas,nsas,inse";
const CHOICE = "eq,nteq,inna,ntin,lk,stwt,enwt,ntlk,any,fvc,fvf,fvt,saas,nsas";
const HTML = "lk,ntlk,em,ntem,any,fvc,fvf,fvt";
const SCRIPT = "lk,ntlk,ntem,any,fvc,fvf,fvt";
const JOURNAL = "fvc";
const CALENDAR =
	"on,nton,bf,atbf,af,ataf,btw,dtpt,rltv,snc,em,ntem,any,fvc,saas,nsas,date_more,date_less";

/**
 * Field types with an operator menu of their own, as the platform's list
 * filter defines them (`sysopers` in `condition_global_variables14.js`).
 *
 * @category List API
 */
export const LIST_FILTER_TYPE_OPERATORS = {
	auto_increment: INTEGER,
	boolean: "eq,nteq,em,ntem,any,fvc,fvf,fvt,saas,nsas",
	calendar: CALENDAR,
	// The platform reads these date types as `calendar` (its `dateTypes`).
	glide_date_time: CALENDAR,
	glide_date: CALENDAR,
	date: CALENDAR,
	datetime: CALENDAR,
	due_date: CALENDAR,
	calendar_date_time: CALENDAR,
	choice: CHOICE,
	referencechoice: "eq,nteq,inna,ntin,lk,stwt,enwt,ntlk,any",
	composite_field: "stwt,lk,ntlk,any",
	composite_name: STRING,
	conditions: STRING,
	condition_string: STRING,
	css: HTML,
	decimal: INTEGER,
	currency: "eq,nteq,em,ntem,lt,gt,lteq,gteq,btw",
	currency2: "eq,nteq,em,ntem,lt,gt,lteq,gteq,btw",
	email: STRING,
	email_script: STRING,
	field_name: STRING,
	geo_point: "eq,nteq,dsw",
	glide_duration: "eq,nteq,em,ntem,lt,gt,lteq,gteq,btw,any,fvc",
	glide_encrypted: "eq,nteq,em,ntem",
	glide_list: "lk,ntlk,em,ntem,fvc,fvf,fvt,eqd",
	GUID: STRING,
	html: HTML,
	html_script: STRING,
	html_template: SCRIPT,
	ip_addr: STRING,
	integer: INTEGER,
	integer_choice:
		"eq,nteq,inna,ntin,em,ntem,lt,gt,lteq,gteq,btw,any,fvc,fvf,fvt,saas,nsas",
	journal: JOURNAL,
	journal_input: JOURNAL,
	long: INTEGER,
	longint: INTEGER,
	multi_two_lines: STRING,
	percent_complete: INTEGER,
	ph_number: STRING,
	phone_number_e164: STRING,
	price: "eq,nteq,em,ntem,lt,gt,lteq,gteq,btw",
	reference:
		"eq,nteq,em,ntem,stwt,enwt,lk,ntlk,any,saas,nsas,es,eqd,fvc,fvf,fvt,inh,inhd",
	referencevariable: "eq,nteq,em,ntem",
	record_hierarchy_path: STRING,
	replication_payload: STRING,
	script: SCRIPT,
	script_plain: SCRIPT,
	script_server: SCRIPT,
	string: STRING,
	string_choice: CHOICE,
	string_clob: "lk,ntlk,stwt,enwt,em,ntem,any,fvc,fvf,fvt",
	string_full_utf8: STRING,
	string_numeric: "eq,nteq,lk,ntlk,stwt,enwt,btw,any,fvc,fvf,fvt,saas,nsas",
	sys_class_name: "eq,nteq,inst,any,fvc,fvf,fvt",
	sysevent_name: STRING,
	table_name: STRING,
	timer: INTEGER,
	translated_field: STRING,
	translated_html: HTML,
	translated_text: STRING,
	translated_basic: "eq,nteq,em,ntem",
	url: STRING,
	uuid: "eq,nteq,inna,ntin,em,ntem,any",
	workflow: CHOICE,
	xml: HTML,
	domain_path: STRING,
	tree_code: STRING,
	tree_path: STRING,
	source_id: STRING,
	source_name: STRING,
	source_table: STRING,
	sc_attachment: "em,ntem",
	related_tags: "eq,nteq,em,ntem,stwt,lk",
} as const;

/**
 * A field type listed in {@link LIST_FILTER_TYPE_OPERATORS}.
 *
 * @category List API
 */
export type ListFilterFieldType = keyof typeof LIST_FILTER_TYPE_OPERATORS;

const MENU_BY_TYPE = new Map<string, ListFilterOperatorDef[]>();
for (const [type, codes] of Object.entries(LIST_FILTER_TYPE_OPERATORS)) {
	const menu = codes
		.split(",")
		.map((code) => OPERATOR_BY_PLATFORM_CODE[code])
		.filter((v): v is ListFilterOperator => v !== undefined)
		.map((v) => OPERATOR_BY_VALUE.get(v) as ListFilterOperatorDef)
		// `btw` is a date range only on date columns; numbers and text don't get it yet.
		.filter((op) => !op.date || codes === CALENDAR);
	// A menu with no value operator yet (e.g. journal) keeps the default menu.
	if (menu.some((op) => !op.unary)) MENU_BY_TYPE.set(type, menu);
}

const DEFAULT_MENU = LIST_FILTER_OPERATORS.filter(
	(op) => !op.hidden && !op.date,
);

/**
 * The operators a column's filter menu offers, by its `internalType` (as the
 * list layout reports it), in the platform's order. Each type offers the
 * operators from {@link LIST_FILTER_TYPE_OPERATORS} that
 * {@link LIST_FILTER_OPERATORS} supports. A type it doesn't list, or one with
 * no value operator supported yet (such as `journal`), gets the text menu:
 * every operator that isn't hidden or a date operator.
 *
 * @category List API
 */
export function getListFilterOperatorsForType(
	internalType?: ListFilterFieldType | (string & {}),
): ListFilterOperatorDef[] {
	return (internalType && MENU_BY_TYPE.get(internalType)) || DEFAULT_MENU;
}

/**
 * The operator a column's filter starts on, by its `internalType`:
 * {@link DEFAULT_LIST_FILTER_OPERATOR} when the type's menu offers it, else
 * the menu's first operator (`is` for a boolean or number, `on` for a date).
 *
 * @category List API
 */
export function getDefaultListFilterOperatorForType(
	internalType?: ListFilterFieldType | (string & {}),
): ListFilterOperator {
	const menu = getListFilterOperatorsForType(internalType);
	return menu.some((op) => op.value === DEFAULT_LIST_FILTER_OPERATOR)
		? DEFAULT_LIST_FILTER_OPERATOR
		: menu[0].value;
}

/**
 * A filter counts as "applied" when it can actually narrow the results: a unary
 * operator (`is empty` / `is not empty`) always does; a value operator does only
 * once its value is non-blank, and a date operator only once it has a whole
 * `YYYY-MM-DD` date (both dates for `between`). Only applied filters build
 * query clauses or take part in matching.
 *
 * @category List API
 */
export function isListFilterActive(
	filter: ListFilter | undefined,
): filter is ListFilter {
	if (!filter) return false;
	const op = OPERATOR_BY_VALUE.get(filter.operator);
	if (!op) return false;
	if (op.date) return filterDates(filter) !== null;
	return op.unary === true || filter.value.trim() !== "";
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A date filter's dates, or `null` unless each is `YYYY-MM-DD` (two for `between`). */
function filterDates(filter: ListFilter): string[] | null {
	const dates = filter.value.split(",").map((d) => d.trim());
	const count = filter.operator === "between" ? 2 : 1;
	return dates.length === count && dates.every((d) => ISO_DATE.test(d))
		? dates
		: null;
}

/**
 * A date filter's clause, in the form the platform's own list filter sends.
 * `gs.dateGenerate` reads the date in the user's time zone; a plain value would be UTC.
 */
function dateClause(
	field: string,
	op: ListFilterOperatorDef,
	[from, to]: string[],
): string {
	const at = (date: string, time: string) =>
		`javascript:gs.dateGenerate('${date}','${time}')`;
	switch (op.value) {
		case "on":
		case "noton":
			return `${field}${op.query}${from}@${at(from, "start")}@${at(from, "end")}`;
		case "before":
			return `${field}<${at(from, "00:00:00")}`;
		case "after":
			return `${field}>${at(from, "23:59:59")}`;
		default:
			return `${field}BETWEEN${at(from, "00:00:00")}@${at(to, "23:59:59")}`;
	}
}

/**
 * Encode the applied filters as ServiceNow query clauses joined by `^`, e.g.
 * `short_descriptionLIKEemail^priority=1`. Composed onto the base query so
 * filtering happens server-side alongside sort/group. Inactive (blank-value)
 * filters are skipped. Values are literals: each `^` is escaped as `^^`, so a
 * value can't add clauses of its own. The exception is `^GROUPBY`: the instance
 * still reads it as a clause, and an unknown field after it fails the request.
 * A date operator matches whole days in the user's time zone, and builds a
 * clause only from strict `YYYY-MM-DD` dates.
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
		if (op.date) {
			clauses.push(dateClause(field, op, filterDates(filter) ?? []));
			continue;
		}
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
 * the raw stored value. Date operators compare the date the raw value starts
 * with (`YYYY-MM-DD`), as stored, with no time zone conversion; a value without
 * one doesn't match.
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
		const dates = getListFilterOperator(filter.operator)?.date
			? filterDates(filter)
			: null;
		if (dates) {
			if (!matchesDate(raw.slice(0, 10), filter.operator, dates)) return false;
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

function matchesDate(
	date: string,
	operator: ListFilterOperator,
	[from, to]: string[],
): boolean {
	if (!ISO_DATE.test(date)) return false;
	switch (operator) {
		case "on":
			return date === from;
		case "noton":
			return date !== from;
		case "before":
			return date < from;
		case "after":
			return date > from;
		default:
			return from <= date && date <= to;
	}
}
