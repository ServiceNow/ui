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

import type { FormLayout, GraphQLFormLayoutResponse } from './types'
import {
    NOW_SCHEMA_UI_FORM_OPERATION_NAME,
    OPTIONAL_DICTIONARY_FIELDS,
    buildFormQuery,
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
