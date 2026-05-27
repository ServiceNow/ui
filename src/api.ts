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
 * Fetch table metadata.
 * Endpoint: MetadataService — /api/now/ui/meta/{tableName}
 * Returns: { tableName, columns: { <name>: { ...meta } } }
 *
 * MetadataService wraps the response in { result: ... } following the
 * standard REST convention.
 */
export async function fetchTableMeta(table: string): Promise<GlideTableMeta> {
    const body = await getJSON<{ result: GlideTableMeta } | GlideTableMeta>(
        `/api/now/ui/meta/${encodeURIComponent(table)}`
    )
    return 'result' in (body as any) ? (body as { result: GlideTableMeta }).result : (body as GlideTableMeta)
}

/**
 * Fetch a single record with display values.
 * Endpoint: GlideRecordAPI — /api/now/ui/glideRecord/{tableName}/{sys_id}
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
 * Update a record. Used by the form's save handler (optional in the prototype).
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
