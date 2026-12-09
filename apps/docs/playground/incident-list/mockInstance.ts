/**
 * A stand-in for a ServiceNow instance, in memory. NowList's table mode sends
 * its requests through `instance.httpClient`, so this client answers the few
 * endpoints the list calls, the way the platform would: it applies the query
 * NowList encodes (filters, `GROUPBY`, `ORDERBY`) and pages with `offset` and
 * `limit`. Pass it to a `NowInstanceProvider`.
 */
import type {
	InstanceOptions,
	ListFilterOperator,
	ListRecord,
} from "@servicenow/ui-sdk";
import { recordMatchesFilters } from "@servicenow/ui-sdk";
import { choices, records } from "./data";

const TABLE = "incident";
/** Groups per page when grouped; the platform pages groups by a fixed window. */
const GROUP_WINDOW = 20;
/** Makes the loading state visible, as a real round-trip would. */
const LATENCY_MS = 250;

const allColumns = [
	{ name: "number", label: "Number", type: "string" },
	{ name: "short_description", label: "Short description", type: "string" },
	{ name: "priority", label: "Priority", type: "integer", isChoice: true },
	{ name: "state", label: "State", type: "integer", isChoice: true },
	{
		name: "assigned_to",
		label: "Assigned to",
		type: "reference",
		refTable: "sys_user",
	},
	{ name: "sys_updated_on", label: "Updated", type: "glide_date_time" },
	{ name: "active", label: "Active", type: "boolean" },
];

/** The columns a user saved in "Edit columns". */
let savedColumns = [
	"number",
	"short_description",
	"priority",
	"state",
	"assigned_to",
];

/** The query tokens NowList's filters encode to, longest first. */
const OPERATORS: [string, ListFilterOperator][] = [
	["NOT LIKE", "notcontains"],
	["ISNOTEMPTY", "isnotempty"],
	["STARTSWITH", "startswith"],
	["ENDSWITH", "endswith"],
	["ISEMPTY", "isempty"],
	["LIKE", "contains"],
	["IN", "in"],
	["!=", "isnot"],
	["=", "is"],
];
const CONDITION = new RegExp(
	`^([a-z0-9_.]+)(${OPERATORS.map(([token]) => token.replace(/[!.]/g, "\\$&")).join("|")})(.*)$`,
);

type Query = {
	matches: (record: ListRecord) => boolean;
	orderBy: { field: string; desc: boolean }[];
	groupBy?: string;
};

/** Parse an encoded query such as `active=true^priority=1^ORDERBYDESCnumber`. */
function parseQuery(encoded: string): Query {
	const conditions: ((record: ListRecord) => boolean)[] = [];
	const orderBy: Query["orderBy"] = [];
	let groupBy: string | undefined;
	for (const clause of encoded.split("^").filter(Boolean)) {
		if (clause.startsWith("ORDERBYDESC")) {
			orderBy.push({ field: clause.slice(11), desc: true });
		} else if (clause.startsWith("ORDERBY")) {
			orderBy.push({ field: clause.slice(7), desc: false });
		} else if (clause.startsWith("GROUPBY")) {
			groupBy = clause.slice(7);
		} else {
			const match = CONDITION.exec(clause);
			if (!match) continue;
			const [, field, token, value] = match;
			const operator = OPERATORS.find(([t]) => t === token)?.[1] ?? "is";
			conditions.push((record) =>
				recordMatchesFilters(record, { [field]: { operator, value } }),
			);
		}
	}
	return {
		matches: (record) => conditions.every((test) => test(record)),
		orderBy,
		groupBy,
	};
}

const raw = (record: ListRecord, field: string) =>
	String(record.fields[field]?.value ?? "");

function sortRecords(rows: ListRecord[], orderBy: Query["orderBy"]) {
	return [...rows].sort((a, b) => {
		for (const { field, desc } of orderBy) {
			const order = raw(a, field).localeCompare(raw(b, field), "en", {
				numeric: true,
			});
			if (order !== 0) return desc ? -order : order;
		}
		return 0;
	});
}

/** One record as a `getListLayout` row, with the requested columns only. */
function toRow(record: ListRecord, columns: string[]) {
	return {
		className: TABLE,
		uniqueId: record.sysId,
		displayValue: record.fields.number?.displayValue,
		rowData: columns.map((name) => {
			const field = record.fields[name];
			const column = allColumns.find((c) => c.name === name);
			return {
				columnName: name,
				columnData: {
					value: field?.value ?? "",
					displayValue: field?.displayValue ?? "",
					recordClassName: column?.refTable ?? TABLE,
					referenceKeySysId: null,
				},
			};
		}),
	};
}

type ListVariables = {
	table: string;
	columns: string | null;
	query: string;
	fixedQuery: string;
	limit: number;
	offset: number;
};

/** The `GlideListLayout_Query.getListLayout` backend, grouped or not. */
function getListLayout(variables: ListVariables) {
	const { matches, orderBy, groupBy } = parseQuery(
		[variables.fixedQuery, variables.query].filter(Boolean).join("^"),
	);
	const columns = variables.columns?.split(",") ?? savedColumns;
	const sorted = sortRecords(records.filter(matches), orderBy);
	const { limit, offset } = variables;

	let queryRows: unknown[];
	let groupCount: number | undefined;
	if (groupBy) {
		const buckets = new Map<string, ListRecord[]>();
		// Groups follow the requested direction when the list is sorted on the
		// grouped field; the stable sort keeps the requested order within each.
		const groupDesc = orderBy.find((o) => o.field === groupBy)?.desc ?? false;
		for (const record of sortRecords(sorted, [
			{ field: groupBy, desc: groupDesc },
		])) {
			const key = raw(record, groupBy);
			buckets.set(key, [...(buckets.get(key) ?? []), record]);
		}
		groupCount = buckets.size;
		// Grouped, `offset` pages the groups and `limit` caps rows per group.
		queryRows = [...buckets]
			.slice(offset, offset + GROUP_WINDOW)
			.map(([value, members]) => ({
				value,
				displayValue: members[0].fields[groupBy]?.displayValue || "(empty)",
				field: groupBy,
				aggregateQuery: `${groupBy}=${value}`,
				count: members.length,
				query: members.slice(0, limit).map((r) => toRow(r, columns)),
			}));
	} else {
		queryRows = sorted
			.slice(offset, offset + limit)
			.map((r) => toRow(r, columns));
	}

	return {
		data: {
			GlideListLayout_Query: {
				getListLayout: {
					tableLabel: "Incident",
					allColumns: allColumns
						.filter((c) => columns.includes(c.name))
						.map((c) => ({
							columnName: c.name,
							internalType: c.type,
							columnData: {
								label: c.label,
								fullLabel: c.label,
								internalType: c.type,
								isSortable: true,
								isGroupable: true,
								isChoice: c.isChoice ?? false,
								referenceDisplayName: "",
								tableName: c.refTable ?? TABLE,
							},
						})),
					layoutQuery: {
						table: TABLE,
						count: sorted.length,
						groupCount,
						orderByColumn: orderBy[0]?.field ?? "",
						orderByIsDescending: orderBy[0]?.desc ?? false,
						queryRows,
					},
					metadata: groupBy
						? { isGrouped: true, groupedColumn: groupBy }
						: null,
				},
			},
		},
	};
}

type GraphQLRequest = { operationName: string; variables: ListVariables };

function graphql({ operationName, variables }: GraphQLRequest) {
	switch (operationName) {
		case "nowUiRecordList":
		case "nowUiRecordListGrouped":
			return getListLayout(variables);
		// "Edit columns": every field of the table.
		case "snListSelector":
			return {
				data: {
					GlideLayout_Query: {
						fieldNameListDataRetriever: {
							fieldGlideList: [
								{
									fieldNameData: allColumns.map((c) => ({
										value: c.name,
										displayValue: c.label,
										isFieldReferenceType: c.type === "reference",
										referenceDataKey: c.refTable ?? null,
									})),
								},
							],
						},
					},
				},
			};
		// The fallback choice lookup. `sys_choice` below already answers.
		case "nowUiChoiceDataBatch":
			return { data: { GlideLayout_Query: {} } };
		default:
			throw new Error(`Mock instance: no handler for "${operationName}".`);
	}
}

export const mockInstance: InstanceOptions = {
	baseUrl: "",
	httpClient: {
		// The SDK reads the body from `response.data`.
		async request(url, method, options) {
			await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
			return { data: respond(url.split("?")[0], method, options) };
		},
	},
};

function respond(
	path: string,
	method: string,
	options: { data?: unknown; params?: Record<string, unknown> },
) {
	if (path === "/api/now/graphql" && method === "POST") {
		return graphql(options.data as GraphQLRequest);
	}
	// The filter row's choice lists.
	if (path === "/api/now/table/sys_choice" && method === "GET") {
		return {
			result: Object.entries(choices).flatMap(([element, list]) =>
				list.map((choice) => ({ element, ...choice })),
			),
		};
	}
	// "Edit columns" saves the user's selection.
	if (path.startsWith("/api/now/ui/personalize_columns/")) {
		savedColumns = String(options.params?.sysparm_fields ?? "").split(",");
		return {};
	}
	throw new Error(`Mock instance: no handler for ${method} ${path}.`);
}
