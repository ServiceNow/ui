/**
 * HTTP client for the ServiceNow instance.
 *
 * Two operations:
 *   - `fetchFormLayout` — POST /api/now/graphql with the nowSchemaUiForm
 *     operation. Returns combined layout + metadata + record values.
 *   - `updateRecord`    — PUT /api/now/ui/glideRecord/{table}/{sys_id} for
 *     save (still REST; no GraphQL mutation in use yet).
 *
 * Uses `sn-http-request` instead of `fetch`. The factory auto-injects
 * `X-UserToken` from `window.g_ck` — we don't manage it ourselves.
 *
 * Same-origin only. For cross-origin / external use, wrap or replace.
 */

// `sn-http-request` ships without TypeScript types today; declared as a
// loose factory contract here. Tighten when upstream ships d.ts.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SnHttpClient = {
    request: (
        url: string,
        method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
        options: {
            headers?: Record<string, unknown>
            params?: Record<string, unknown>
            data?: unknown
        }
    ) => Promise<any>
}

type SnHttpFactoryOptions = { xsrfToken?: string; batching?: boolean }

// Lazy import — factory and module-load happen on first use so consumers
// (e.g. the playground bundling core into a static page) don't fail at
// import time when `window.g_ck` isn't defined.
let _http: SnHttpClient | null = null
async function getHttp(): Promise<SnHttpClient> {
    if (_http) return _http
    const mod: { snHttpFactory: (opts: SnHttpFactoryOptions) => SnHttpClient } = await import(
        'sn-http-request'
    )
    _http = mod.snHttpFactory({
        xsrfToken: typeof window !== 'undefined' ? (window as any).g_ck ?? '' : '',
        batching: false,
    })
    return _http
}

import type {
    FormLayout,
    GraphQLFormLayoutResponse,
    ListFieldValue,
    ListRecord,
    TableApiCell,
    TableApiRecord,
    TableApiResponse,
    GraphQLReferenceDataResponse,
    ReferenceDataRetriever,
} from './types'
import {
    NOW_SCHEMA_UI_FORM_OPERATION_NAME,
    OPTIONAL_DICTIONARY_FIELDS,
    buildFormQuery,
    SN_REFERENCE_DATA_OPERATION_NAME,
    SN_REFERENCE_DATA_QUERY,
} from './queries'

export type FormQueryVariables = {
    table: string
    sysId?: string
    view?: string
    query?: string
    parentTable?: string
    parentRecordSysId?: string
    expandGlideVars?: boolean
    skipRelatedListEval?: boolean
}

/**
 * One round-trip to fetch schema + record + layout. Throws on GraphQL
 * errors or when `formLayout` is missing from the response.
 */
export async function fetchFormLayout(variables: FormQueryVariables): Promise<FormLayout> {
    const http = await getHttp()

    const requestVariables = {
        table: variables.table,
        view: variables.view ?? 'default',
        sysId: variables.sysId ?? '',
        query: variables.query ?? '',
        parentTable: variables.parentTable ?? '',
        parentRecordSysId: variables.parentRecordSysId ?? '',
        expandGlideVars: variables.expandGlideVars ?? true,
        skipRelatedListEval: variables.skipRelatedListEval ?? true,
    }

    const post = async (query: string): Promise<GraphQLFormLayoutResponse> => {
        const response = await http.request('/api/now/graphql', 'POST', {
            data: {
                operationName: NOW_SCHEMA_UI_FORM_OPERATION_NAME,
                query,
                variables: requestVariables,
            },
        })
        // sn-http-request follows axios-style: response.data is the parsed body.
        // Some wrappers return the body directly — fall through if so.
        return response?.data ?? response
    }

    let body = await post(buildFormQuery())

    // Optional dictionary fields may not exist on older instance schemas. If
    // the server rejects them as undefined, drop just those fields and retry
    // once so the form still loads instead of failing outright.
    const undefinedOptionalFields = OPTIONAL_DICTIONARY_FIELDS.filter((field) =>
        body.errors?.some(
            (e) => e.message?.includes('FieldUndefined') && e.message.includes(field)
        )
    )
    if (undefinedOptionalFields.length) {
        body = await post(buildFormQuery(undefinedOptionalFields))
    }

    if (body.errors?.length) {
        throw new Error(
            `[now-schema-ui] GraphQL error: ${body.errors.map((e) => e.message).join('; ')}`
        )
    }

    const formLayout = body.data?.GlideLayout_Query?.formLayout
    if (!formLayout) {
        throw new Error('[now-schema-ui] GraphQL response missing formLayout')
    }
    return formLayout
}

/**
 * Update a record. Still uses the REST GlideRecord endpoint — we'll
 * migrate to a GraphQL mutation in a later PR when we have a sample.
 */
export async function updateRecord(
    table: string,
    sysId: string,
    payload: Record<string, unknown>
): Promise<unknown> {
    const http = await getHttp()
    const response = await http.request(
        `/api/now/ui/glideRecord/${encodeURIComponent(table)}/${encodeURIComponent(sysId)}`,
        'PUT',
        { data: payload }
    )
    return response?.data ?? response
}

/* ─── record list (Table REST API) ─── */

export type TableQueryVariables = {
    /** Table to read (e.g. `incident`). */
    table: string
    /**
     * Restrict the columns returned. `sys_id` is always added so each row
     * has a stable key. Omit to let the platform return every field.
     */
    fields?: string[]
    /** Encoded query (the `sysparm_query` string, e.g. `active=true^ORDERBYnumber`). */
    query?: string
    /** Max rows to return. Defaults to 50. */
    limit?: number
    /** Row offset for paging. Defaults to 0. */
    offset?: number
    /** Form/list view whose column set + ACLs apply. */
    view?: string
    /**
     * Sort field. Appended to the query as an `ORDERBY` clause (server-side
     * sort), so it composes with any `ORDERBY` already in `query`.
     */
    orderBy?: string
    /** Sort direction for `orderBy`. Defaults to `asc`. */
    orderDir?: 'asc' | 'desc'
}

/**
 * Fetch a page of records from a table via the REST Table API
 * (`GET /api/now/table/{table}`), requested with `sysparm_display_value=all`
 * so each field carries both its raw `value` and `displayValue`. Rows are
 * normalized to {@link ListRecord}. `total` is read from the
 * `X-Total-Count` header when the gateway includes it.
 *
 * Same-origin, `X-UserToken`-authenticated, like {@link fetchFormLayout}.
 */
export async function fetchTableRecords(
    variables: TableQueryVariables
): Promise<{ records: ListRecord[]; total?: number }> {
    const http = await getHttp()
    const { table, fields, query, limit = 50, offset = 0, view, orderBy, orderDir } = variables

    const params: Record<string, unknown> = {
        sysparm_display_value: 'all',
        sysparm_limit: limit,
        sysparm_offset: offset,
    }
    // Server-side sort: ServiceNow encodes ordering in the query as
    // `ORDERBY{field}` / `ORDERBYDESC{field}`. Append it so it composes with
    // any ordering the caller already put in `query`.
    const orderClause = orderBy ? `ORDERBY${orderDir === 'desc' ? 'DESC' : ''}${orderBy}` : ''
    const fullQuery = [query, orderClause].filter(Boolean).join('^')
    if (fullQuery) params.sysparm_query = fullQuery
    if (view) params.sysparm_view = view
    if (fields && fields.length) {
        // Always include sys_id so each row has a stable key. Dedupe with
        // concat + filter rather than `Array.from(new Set(...))`: ServiceNow
        // classic UI pages load Prototype.js, whose non-spec `Array.from`
        // returns [] for a Set — which would blank out sysparm_fields.
        const wanted = ['sys_id']
            .concat(fields)
            .filter((field, i, arr) => arr.indexOf(field) === i)
        params.sysparm_fields = wanted.join(',')
    }

    const response = await http.request(
        `/api/now/table/${encodeURIComponent(table)}`,
        'GET',
        { params }
    )
    const body: TableApiResponse = response?.data ?? response

    if (body?.error) {
        throw new Error(
            `[now-schema-ui] Table API error: ${body.error.message ?? body.error.detail ?? 'unknown'}`
        )
    }

    return {
        records: (body.result ?? []).map(normalizeRow),
        total: readTotalCount(response),
    }
}

/** Normalize one raw Table API row into a {@link ListRecord}. */
function normalizeRow(raw: TableApiRecord): ListRecord {
    const fields: Record<string, ListFieldValue> = {}
    let sysId = ''
    for (const [name, cell] of Object.entries(raw)) {
        const fv = toFieldValue(cell)
        fields[name] = fv
        if (name === 'sys_id') sysId = fv.value
    }
    return { sysId, fields }
}

/** Coerce a raw cell (object with display_value=all, or a bare string) to {@link ListFieldValue}. */
function toFieldValue(cell: TableApiCell): ListFieldValue {
    if (cell && typeof cell === 'object') {
        const value = cell.value ?? ''
        const displayValue = cell.display_value ?? value
        return { value: String(value), displayValue: String(displayValue), link: cell.link }
    }
    const s = cell == null ? '' : String(cell)
    return { value: s, displayValue: s }
}

/** Best-effort read of the `X-Total-Count` response header (case-insensitive). */
function readTotalCount(response: unknown): number | undefined {
    const headers = (response as { headers?: Record<string, unknown> } | null)?.headers
    if (!headers) return undefined
    const raw = headers['x-total-count'] ?? headers['X-Total-Count']
    const n = raw != null ? Number(raw) : NaN
    return Number.isFinite(n) ? n : undefined
}

/**
 * Variables for the reference typeahead. `table` + `field` identify the
 * reference field on the parent record; the server resolves the target
 * table and applies the field's reference qualifier itself.
 */
export type ReferenceDataVariables = {
    /** Parent record's table (e.g. `sc_req_item`). */
    table: string
    /** Reference field name on that table (e.g. `watch_list`). */
    field: string
    /** Typed search text. A leading `*` triggers a "contains" search. */
    chars: string
    /** Parent record sys_id (for ref-qual context). */
    sysId?: string
    /** Max rows to return. Defaults to 25. */
    limit?: number
    offset?: number
    /** Skip the field's reference qualifier. Defaults to false. */
    ignoreRefQual?: boolean
    /** Additional encoded query to AND with the ref qualifier. */
    query?: string
    /** Display column key (referenceKey). */
    referenceKey?: string
    /** Resolve against a different table than the field's declared target. */
    overrideReferenceTable?: string
    sortBy?: string
    orderByDisplayColumn?: boolean
    /** Unsaved field changes on the parent record, serialized. */
    serializedChanges?: string
    encodedRecord?: string
}

/**
 * Run the reference field lookup. Returns the raw `referenceDataRetriever`
 * payload (recent + matched lists). Throws on GraphQL errors or a missing
 * payload. See {@link ReferenceDataVariables} for `chars` / `*` semantics.
 */
export async function fetchReferenceData(
    variables: ReferenceDataVariables
): Promise<ReferenceDataRetriever> {
    const http = await getHttp()

    const response = await http.request('/api/now/graphql', 'POST', {
        data: {
            operationName: SN_REFERENCE_DATA_OPERATION_NAME,
            query: SN_REFERENCE_DATA_QUERY,
            variables: {
                table: variables.table,
                field: variables.field,
                chars: variables.chars,
                sys_id: variables.sysId ?? '',
                encodedRecord: variables.encodedRecord ?? '',
                serializedChanges: variables.serializedChanges ?? '{}',
                ignoreRefQual: variables.ignoreRefQual ?? false,
                paginationLimit: variables.limit ?? 25,
                paginationOffset: variables.offset ?? 0,
                sortBy: variables.sortBy ?? '',
                referenceKey: variables.referenceKey ?? '',
                overrideReferenceTable: variables.overrideReferenceTable ?? '',
                query: variables.query ?? '',
                orderByDisplayColumn: variables.orderByDisplayColumn ?? true,
            },
        },
    })

    const body: GraphQLReferenceDataResponse = response?.data ?? response

    if (body.errors?.length) {
        throw new Error(
            `[now-schema-ui] GraphQL error: ${body.errors.map((e) => e.message).join('; ')}`
        )
    }

    const retriever = body.data?.GlideLayout_Query?.referenceDataRetriever
    if (!retriever) {
        throw new Error('[now-schema-ui] GraphQL response missing referenceDataRetriever')
    }
    return retriever
}
