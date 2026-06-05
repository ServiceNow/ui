/**
 * Coerce a Glide record response into typed data the widgets expect.
 *
 * Glide returns every scalar as a string ("true", "0", "2026-06-01 09:30:00"),
 * but widgets expect proper JS types:
 *   - boolean widget wants `true`/`false`
 *   - number widget wants a finite number
 *   - datetime widget wants "YYYY-MM-DDTHH:mm:ss" (with the `T`, not a space)
 *
 * Choice and reference values stay as strings — they match `oneOf.const`
 * entries and sys_ids respectively.
 */

import type { GlideColumnMeta, GlideRecord, GlideTableMeta } from './types'

function hasChoices(col: GlideColumnMeta): boolean {
    const ct = typeof col.choice_type === 'string' ? Number.parseInt(col.choice_type, 10) : col.choice_type
    return !!ct && ct !== 0 && Array.isArray(col.choices) && (col.choices as unknown[]).length > 0
}

function isReferenceField(col: GlideColumnMeta): boolean {
    return typeof col.reference === 'string' && col.reference.length > 0
}

function coerceValue(rawValue: unknown, col: GlideColumnMeta): unknown {
    if (rawValue === '' || rawValue == null) return undefined
    if (hasChoices(col) || isReferenceField(col)) return String(rawValue)

    const t = (col.type ?? col.internal_type ?? '').toLowerCase()
    switch (t) {
        case 'boolean': {
            if (typeof rawValue === 'boolean') return rawValue
            const s = String(rawValue).toLowerCase()
            return s === 'true' || s === '1'
        }
        case 'integer':
        case 'longint': {
            const n = Number.parseInt(String(rawValue), 10)
            return Number.isFinite(n) ? n : undefined
        }
        case 'decimal':
        case 'float':
        case 'currency':
        case 'price': {
            const n = Number.parseFloat(String(rawValue))
            return Number.isFinite(n) ? n : undefined
        }
        case 'glide_date_time':
        case 'datetime':
            // "YYYY-MM-DD HH:MM:SS" → "YYYY-MM-DDTHH:MM:SS" for datetime-local
            return String(rawValue).replace(' ', 'T')
        default:
            return String(rawValue)
    }
}

/**
 * Extract a typed `{ name: value }` object from a Glide record response,
 * using the table's metadata to drive per-column coercion.
 */
export function recordToData(record: GlideRecord, meta: GlideTableMeta): Record<string, unknown> {
    const out: Record<string, unknown> = {}
    const cols = meta.columns ?? {}

    for (const name of Object.keys(cols)) {
        const col = { ...cols[name], name } as GlideColumnMeta
        const raw = (record as any)[name]
        if (raw == null) continue
        const rawValue = typeof raw === 'object' && 'value' in raw ? (raw as any).value : raw
        const coerced = coerceValue(rawValue, col)
        if (coerced !== undefined) out[name] = coerced
    }

    return out
}

/**
 * Pull the `display_value` per field. Used by the reference widget to show
 * the resolved sys_user name (etc.) instead of the raw sys_id.
 */
export function recordToDisplayValues(record: GlideRecord, meta: GlideTableMeta): Record<string, string> {
    const out: Record<string, string> = {}
    const cols = meta.columns ?? {}

    for (const name of Object.keys(cols)) {
        const raw = (record as any)[name]
        if (raw && typeof raw === 'object' && 'display_value' in raw && raw.display_value != null) {
            out[name] = String(raw.display_value)
        }
    }

    return out
}
