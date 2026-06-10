/**
 * HTTP client for the ServiceNow instance.
 *
 * Two operations:
 *   - `fetchFormLayout` — POST /api/now/graphql with the nowSchemaUiForm
 *     operation. Returns combined layout + metadata + record values.
 *   - `updateRecord`    — PUT /api/now/ui/glideRecord/{table}/{sys_id} for
 *     save (still REST; no GraphQL mutation in use yet).
 *
 * By default it uses `sn-http-request`, whose factory auto-injects
 * `X-UserToken` from `window.g_ck` against same-origin relative URLs — the
 * right thing inside a ServiceNow UI page.
 *
 * Off-platform (a Node CLI, a Vue/Angular app, tests) there's no `window`
 * and the instance is cross-origin. Call `setHttpClient` with your own
 * client to take over transport + auth. Your client receives the same
 * relative paths (`/api/now/graphql`, …) and is responsible for resolving
 * them against the instance base URL and attaching credentials. See the
 * `user-profile-cli` example for a fetch-based client built from now-sdk's
 * stored credentials.
 */

// `sn-http-request` ships without TypeScript types today; declared as a
// loose factory contract here. Tighten when upstream ships d.ts.
export type SnHttpClient = {
	request: (
		url: string,
		method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH",
		options: {
			headers?: Record<string, unknown>;
			params?: Record<string, unknown>;
			data?: unknown;
		},
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
	) => Promise<any>;
};

type SnHttpFactoryOptions = { xsrfToken?: string; batching?: boolean };

// Lazy import — factory and module-load happen on first use so consumers
// (e.g. the playground bundling core into a static page) don't fail at
// import time when `window.g_ck` isn't defined.
let _http: SnHttpClient | null = null;

/**
 * Override the HTTP client used for every instance call. Pass a custom
 * client (e.g. a `fetch` wrapper that targets a remote instance with
 * explicit auth headers) to run off-platform; pass `null` to fall back to
 * the default `sn-http-request` transport.
 */
export function setHttpClient(client: SnHttpClient | null): void {
	_http = client;
}

async function getHttp(): Promise<SnHttpClient> {
	if (_http) return _http;
	const mod: { snHttpFactory: (opts: SnHttpFactoryOptions) => SnHttpClient } =
		await import("sn-http-request");
	_http = mod.snHttpFactory({
		xsrfToken:
			typeof window !== "undefined" ? ((window as any).g_ck ?? "") : "",
		batching: false,
	});
	return _http;
}

import type {
	FormLayout,
	GraphQLFormLayoutResponse,
	ListFieldValue,
	ListRecord,
	ListColumn,
	ListGroup,
	GraphQLRecordListResponse,
	RecordListColumnDef,
	RecordListQueryRow,
	RecordListGroupRow,
	GraphQLReferenceDataResponse,
	ReferenceDataRetriever,
} from "./types";
import {
	NOW_SCHEMA_UI_FORM_OPERATION_NAME,
	OPTIONAL_DICTIONARY_FIELDS,
	buildFormQuery,
	SN_RECORD_LIST_OPERATION_NAME,
	SN_RECORD_LIST_QUERY,
	SN_RECORD_LIST_GROUPED_QUERY,
	SN_REFERENCE_DATA_OPERATION_NAME,
	SN_REFERENCE_DATA_QUERY,
} from "./queries";

export type FormQueryVariables = {
	table: string;
	sysId?: string;
	view?: string;
	query?: string;
	parentTable?: string;
	parentRecordSysId?: string;
	expandGlideVars?: boolean;
	skipRelatedListEval?: boolean;
};

/**
 * One round-trip to fetch schema + record + layout. Throws on GraphQL
 * errors or when `formLayout` is missing from the response.
 */
export async function fetchFormLayout(
	variables: FormQueryVariables,
): Promise<FormLayout> {
	const http = await getHttp();

	const requestVariables = {
		table: variables.table,
		view: variables.view ?? "default",
		sysId: variables.sysId ?? "",
		query: variables.query ?? "",
		parentTable: variables.parentTable ?? "",
		parentRecordSysId: variables.parentRecordSysId ?? "",
		expandGlideVars: variables.expandGlideVars ?? true,
		skipRelatedListEval: variables.skipRelatedListEval ?? true,
	};

	const post = async (query: string): Promise<GraphQLFormLayoutResponse> => {
		const response = await http.request("/api/now/graphql", "POST", {
			data: {
				operationName: NOW_SCHEMA_UI_FORM_OPERATION_NAME,
				query,
				variables: requestVariables,
			},
		});
		// sn-http-request follows axios-style: response.data is the parsed body.
		// Some wrappers return the body directly — fall through if so.
		return response?.data ?? response;
	};

	let body = await post(buildFormQuery());

	// Optional dictionary fields may not exist on older instance schemas. If
	// the server rejects them as undefined, drop just those fields and retry
	// once so the form still loads instead of failing outright.
	const undefinedOptionalFields = OPTIONAL_DICTIONARY_FIELDS.filter((field) =>
		body.errors?.some(
			(e) => e.message?.includes("FieldUndefined") && e.message.includes(field),
		),
	);
	if (undefinedOptionalFields.length) {
		body = await post(buildFormQuery(undefinedOptionalFields));
	}

	if (body.errors?.length) {
		throw new Error(
			`[now-schema-ui] GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
		);
	}

	const formLayout = body.data?.GlideLayout_Query?.formLayout;
	if (!formLayout) {
		throw new Error("[now-schema-ui] GraphQL response missing formLayout");
	}
	return formLayout;
}

/**
 * Update a record. Still uses the REST GlideRecord endpoint — we'll
 * migrate to a GraphQL mutation in a later PR when we have a sample.
 */
export async function updateRecord(
	table: string,
	sysId: string,
	payload: Record<string, unknown>,
): Promise<unknown> {
	const http = await getHttp();
	const response = await http.request(
		`/api/now/ui/glideRecord/${encodeURIComponent(table)}/${encodeURIComponent(sysId)}`,
		"PUT",
		{ data: payload },
	);
	return response?.data ?? response;
}

/* ─── record list (GlideListLayout GraphQL) ─── */

export type RecordListVariables = {
	/** Table to read (e.g. `incident`). */
	table: string;
	/**
	 * Columns to fetch, in order. Becomes the `columns` arg (comma-joined).
	 * Omit to let the platform return the default list layout.
	 */
	fields?: string[];
	/** Encoded query (the `sysparm_query` string, e.g. `active=true`). */
	query?: string;
	/** Encoded fixed query the user can't remove. */
	fixedQuery?: string;
	/** Max rows to return. Defaults to 50. */
	limit?: number;
	/** Row offset for paging. Defaults to 0. */
	offset?: number;
	/** List view whose column set + ACLs apply. */
	view?: string;
	/** List context category. Defaults to `list`. */
	queryCategory?: string;
	/**
	 * Sort field. Appended to the query as an `ORDERBY` clause (server-side
	 * sort), so it composes with any `ORDERBY` already in `query`.
	 */
	orderBy?: string;
	/** Sort direction for `orderBy`. Defaults to `asc`. */
	orderDir?: "asc" | "desc";
	/**
	 * Group field. Appended to the query as a `GROUPBY{field}` clause. The
	 * server buckets every matching row by this field and returns one group per
	 * distinct value with its true total count (across all pages) plus a page of
	 * the group's records. Surfaced as {@link RecordListResult.groups}.
	 */
	groupBy?: string;
};

export type RecordListResult = {
	records: ListRecord[];
	/** Total matching rows, when the platform returns a count. */
	total?: number;
	/** Column metadata from the resolved list layout. */
	columns: ListColumn[];
	/** The table's label (e.g. "Incident"). */
	tableLabel: string;
	/**
	 * The sort the platform actually applied. When no `orderBy` was
	 * requested, this is the table's configured default order — use it to
	 * reflect the initial sort in the UI.
	 */
	defaultSort?: { field: string; dir: "asc" | "desc" };
	/**
	 * Present only when `groupBy` was requested: one bucket per distinct value,
	 * each with its server-side total count. `records` is the same rows flattened
	 * in group order, so non-grouping consumers keep working unchanged.
	 */
	groups?: ListGroup[];
	/**
	 * Total number of groups across all pages (when grouped). With `limit`/
	 * `offset` paging the groups, this is the pager's total — `groups.length`
	 * is only the current page.
	 */
	groupCount?: number;
};

/**
 * Fetch a page of records via the `GlideListLayout_Query.getListLayout`
 * GraphQL backend (the same one the platform Workspace list uses). Returns
 * normalized {@link ListRecord} rows plus the column metadata and total count.
 *
 * Ordering rides in the `query` arg as a sysparm `ORDERBY` clause (server-side
 * sort); `count` is the total. Same-origin, `X-UserToken`-authenticated.
 */
export async function fetchRecordList(
	variables: RecordListVariables,
): Promise<RecordListResult> {
	const http = await getHttp();
	const {
		table,
		fields,
		query,
		fixedQuery,
		limit = 50,
		offset = 0,
		view,
		queryCategory,
		orderBy,
		orderDir,
		groupBy,
	} = variables;

	// Server-side sort + grouping: ServiceNow encodes both in the query string,
	// `ORDERBY{field}` / `ORDERBYDESC{field}` and `GROUPBY{field}`. Append them
	// so they compose with anything the caller already put in `query`.
	const orderClause = orderBy
		? `ORDERBY${orderDir === "desc" ? "DESC" : ""}${orderBy}`
		: "";
	const groupClause = groupBy ? `GROUPBY${groupBy}` : "";
	const fullQuery = [query, groupClause, orderClause].filter(Boolean).join("^");

	const response = await http.request("/api/now/graphql", "POST", {
		data: {
			// The grouped query adds the aggregate-row fragment; it's sent only
			// when grouping so a wrong group typename can't affect plain lists.
			operationName: SN_RECORD_LIST_OPERATION_NAME,
			query: groupBy ? SN_RECORD_LIST_GROUPED_QUERY : SN_RECORD_LIST_QUERY,
			variables: {
				table,
				columns: fields?.length ? fields.join(",") : null,
				query: fullQuery,
				fixedQuery: fixedQuery ?? "",
				limit,
				offset,
				view: view ?? null,
				queryCategory: queryCategory ?? "list",
			},
		},
	});

	const body: GraphQLRecordListResponse = response?.data ?? response;

	if (body.errors?.length) {
		throw new Error(
			`[now-schema-ui] GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
		);
	}

	const layout = body.data?.GlideListLayout_Query?.getListLayout;
	if (!layout) {
		throw new Error("[now-schema-ui] GraphQL response missing getListLayout");
	}

	const rows = layout.layoutQuery?.queryRows ?? [];
	const count = layout.layoutQuery?.count;
	const groupCount = layout.layoutQuery?.groupCount;
	const orderByColumn = layout.layoutQuery?.orderByColumn;
	const total = typeof count === "number" && count >= 0 ? count : undefined;
	const columns = (layout.allColumns ?? []).map(toListColumn);
	const defaultSort = orderByColumn
		? {
				field: orderByColumn,
				dir: (layout.layoutQuery?.orderByIsDescending ? "desc" : "asc") as
					| "asc"
					| "desc",
			}
		: undefined;

	if (groupBy) {
		// Grouped rows carry their leaf records under `query`; a leaf row carries
		// `uniqueId`. Keep only the group rows and normalize each bucket.
		const groupField = layout.metadata?.groupedColumn || groupBy;
		const groups: ListGroup[] = rows
			.filter(
				(row): row is RecordListGroupRow =>
					"query" in row && Array.isArray(row.query),
			)
			.map((group) => ({
				value: group.value ?? "",
				label: (group.displayValue || group.value) ?? "",
				field: group.field || groupField,
				count: typeof group.count === "number" ? group.count : undefined,
				query: group.aggregateQuery,
				records: (group.query ?? [])
					.filter((row) => row.uniqueId)
					.map(rowToListRecord),
			}));
		return {
			// Flatten in group order so non-grouping consumers see plain rows.
			records: groups.flatMap((g) => g.records),
			total,
			columns,
			tableLabel: layout.tableLabel,
			defaultSort,
			groups,
			groupCount:
				typeof groupCount === "number" && groupCount >= 0
					? groupCount
					: undefined,
		};
	}

	return {
		// Filter out grouped/aggregate rows (no sys_id) — we only render leaf records.
		records: rows
			.filter(
				(row): row is RecordListQueryRow => "uniqueId" in row && !!row.uniqueId,
			)
			.map(rowToListRecord),
		total,
		columns,
		tableLabel: layout.tableLabel,
		defaultSort,
	};
}

/** Normalize one GraphQL query row into a {@link ListRecord}. */
function rowToListRecord(row: RecordListQueryRow): ListRecord {
	const fields: Record<string, ListFieldValue> = {};
	for (const cell of row.rowData ?? []) {
		const cd = cell.columnData;
		// A reference cell points at a record of a different class than the row
		// (e.g. `created_by` on incident → sys_user). Mark it so the list styles it.
		const isReference =
			!!cd.recordClassName && cd.recordClassName !== row.className;
		fields[cell.columnName] = {
			value: cd.value ?? "",
			displayValue: cd.displayValue ?? cd.value ?? "",
			...(isReference && cd.value ? { link: cd.value } : {}),
		};
	}
	return {
		sysId: row.uniqueId ?? "",
		fields,
		className: row.className,
		displayValue: row.displayValue,
	};
}

/** Normalize one `allColumns` entry into {@link ListColumn}. */
function toListColumn(def: RecordListColumnDef): ListColumn {
	const data = def.columnData;
	const internalType = data?.internalType ?? def.internalType;
	return {
		name: def.columnName,
		label: data?.fullLabel || data?.label || def.columnName,
		internalType,
		// For a reference column `tableName` is the *target* table; for others
		// it's the column's defining table, so only surface it for references.
		referenceTable: internalType === "reference" ? data?.tableName : undefined,
		sortable: data?.isSortable ?? true,
		groupable: data?.isGroupable ?? true,
	};
}

/**
 * Variables for the reference typeahead. `table` + `field` identify the
 * reference field on the parent record; the server resolves the target
 * table and applies the field's reference qualifier itself.
 */
export type ReferenceDataVariables = {
	/** Parent record's table (e.g. `sc_req_item`). */
	table: string;
	/** Reference field name on that table (e.g. `watch_list`). */
	field: string;
	/** Typed search text. A leading `*` triggers a "contains" search. */
	chars: string;
	/** Parent record sys_id (for ref-qual context). */
	sysId?: string;
	/** Max rows to return. Defaults to 25. */
	limit?: number;
	offset?: number;
	/** Skip the field's reference qualifier. Defaults to false. */
	ignoreRefQual?: boolean;
	/** Additional encoded query to AND with the ref qualifier. */
	query?: string;
	/** Display column key (referenceKey). */
	referenceKey?: string;
	/** Resolve against a different table than the field's declared target. */
	overrideReferenceTable?: string;
	sortBy?: string;
	orderByDisplayColumn?: boolean;
	/** Unsaved field changes on the parent record, serialized. */
	serializedChanges?: string;
	encodedRecord?: string;
};

/**
 * Run the reference field lookup. Returns the raw `referenceDataRetriever`
 * payload (recent + matched lists). Throws on GraphQL errors or a missing
 * payload. See {@link ReferenceDataVariables} for `chars` / `*` semantics.
 */
export async function fetchReferenceData(
	variables: ReferenceDataVariables,
): Promise<ReferenceDataRetriever> {
	const http = await getHttp();

	const response = await http.request("/api/now/graphql", "POST", {
		data: {
			operationName: SN_REFERENCE_DATA_OPERATION_NAME,
			query: SN_REFERENCE_DATA_QUERY,
			variables: {
				table: variables.table,
				field: variables.field,
				chars: variables.chars,
				sys_id: variables.sysId ?? "",
				encodedRecord: variables.encodedRecord ?? "",
				serializedChanges: variables.serializedChanges ?? "{}",
				ignoreRefQual: variables.ignoreRefQual ?? false,
				paginationLimit: variables.limit ?? 25,
				paginationOffset: variables.offset ?? 0,
				sortBy: variables.sortBy ?? "",
				referenceKey: variables.referenceKey ?? "",
				overrideReferenceTable: variables.overrideReferenceTable ?? "",
				query: variables.query ?? "",
				orderByDisplayColumn: variables.orderByDisplayColumn ?? true,
			},
		},
	});

	const body: GraphQLReferenceDataResponse = response?.data ?? response;

	if (body.errors?.length) {
		throw new Error(
			`[now-schema-ui] GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
		);
	}

	const retriever = body.data?.GlideLayout_Query?.referenceDataRetriever;
	if (!retriever) {
		throw new Error(
			"[now-schema-ui] GraphQL response missing referenceDataRetriever",
		);
	}
	return retriever;
}
