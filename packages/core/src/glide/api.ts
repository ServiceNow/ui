/**
 * REST wrappers for the two glide-ng endpoints we depend on:
 *
 *   - GET  /api/now/ui/meta/{table}                 → table metadata
 *   - GET  /api/now/ui/glideRecord/{table}/{sysId}  → single record
 *   - PUT  /api/now/ui/glideRecord/{table}/{sysId}  → update
 *
 * Same-origin only — uses `window.g_ck` for the X-UserToken header. For
 * cross-origin / external use, wrap or replace these functions.
 */

import type { GlideRecord, GlideTableMeta } from './types'

declare global {
    interface Window {
        g_ck: string
    }
}

const baseHeaders = (): HeadersInit => ({
    Accept: 'application/json',
    'X-UserToken': window.g_ck,
})

async function getJSON<T>(url: string): Promise<T> {
    const res = await fetch(url, { method: 'GET', headers: baseHeaders() })
    if (!res.ok) {
        let detail = `HTTP ${res.status}`
        try {
            const body = await res.json()
            detail = body?.error?.message ?? detail
        } catch {
            // body wasn't JSON
        }
        throw new Error(`GET ${url} failed: ${detail}`)
    }
    return (await res.json()) as T
}

/**
 * MetadataService — /api/now/ui/meta/{tableName}.
 * Returns `{ tableName, columns: { <name>: { ...meta } } }` wrapped in
 * `{ result: ... }`.
 */
export async function fetchTableMeta(table: string): Promise<GlideTableMeta> {
    const body = await getJSON<{ result: GlideTableMeta } | GlideTableMeta>(
        `/api/now/ui/meta/${encodeURIComponent(table)}`
    )
    return 'result' in (body as any) ? (body as { result: GlideTableMeta }).result : (body as GlideTableMeta)
}

/**
 * GlideRecordAPI — /api/now/ui/glideRecord/{tableName}/{sys_id}.
 * Always requests `sysparm_display_value=all` so each field comes back as
 * `{ value, display_value }`.
 */
export async function fetchRecord(
    table: string,
    sysId: string,
    view?: string
): Promise<GlideRecord> {
    const params = new URLSearchParams()
    params.set('sysparm_display_value', 'all')
    params.set('sysparm_exclude_reference_link', 'true')
    if (view) params.set('sysparm_view', view)

    const body = await getJSON<{ result: GlideRecord } | GlideRecord>(
        `/api/now/ui/glideRecord/${encodeURIComponent(table)}/${encodeURIComponent(sysId)}?${params}`
    )
    return 'result' in (body as any) ? (body as { result: GlideRecord }).result : (body as GlideRecord)
}

/**
 * Update a record. Used by the save flow.
 */
export async function updateRecord(
    table: string,
    sysId: string,
    payload: Record<string, unknown>
): Promise<unknown> {
    const res = await fetch(
        `/api/now/ui/glideRecord/${encodeURIComponent(table)}/${encodeURIComponent(sysId)}`,
        {
            method: 'PUT',
            headers: {
                ...baseHeaders(),
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        }
    )
    if (!res.ok) {
        let detail = `HTTP ${res.status}`
        try {
            const body = await res.json()
            detail = body?.error?.message ?? detail
        } catch {
            // body wasn't JSON
        }
        throw new Error(`PUT failed: ${detail}`)
    }
    return res.json()
}
