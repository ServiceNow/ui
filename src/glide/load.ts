/**
 * High-level loaders for Glide table data.
 *
 *   loadGlideSchema(table)        → { schema, ui, meta }
 *   loadGlideRecord(table, sysId) → { data, displayValues }
 *
 * They're separate functions on purpose: schema-only consumers (e.g. a form
 * preview / schema editor) don't need to fetch a record, and record-only
 * consumers who already have the schema can skip the meta round-trip by
 * passing the previously-loaded `meta` in `LoadRecordOptions`.
 *
 * The underlying primitives (`fetchTableMeta`, `fetchRecord`, transformers,
 * coerce) are also exported — drop down if you need finer control.
 */

import type { JSONSchema7 } from 'json-schema'
import type { GlideTableMeta } from './types'
import { fetchRecord, fetchTableMeta } from './api'
import { recordToData, recordToDisplayValues } from './coerce'
import { glideMetaToJsonSchema, glideMetaToUiSchema, type UISchema } from './transform'

export type LoadSchemaResult = {
    schema: JSONSchema7
    ui: UISchema
    /** The raw metadata, kept so callers can reuse it (e.g. pass to loadGlideRecord). */
    meta: GlideTableMeta
}

export type LoadRecordResult = {
    data: Record<string, unknown>
    displayValues: Record<string, string>
}

export type LoadRecordOptions = {
    view?: string
    /**
     * If you already fetched meta (e.g. from a prior loadGlideSchema call),
     * pass it here to skip a redundant /api/now/ui/meta call.
     */
    meta?: GlideTableMeta
}

/**
 * Fetch metadata for `table` and return a renderer-ready JSON Schema + UI
 * Schema pair. Agents can edit either before passing them to <now-schema-form>.
 */
export async function loadGlideSchema(table: string): Promise<LoadSchemaResult> {
    const meta = await fetchTableMeta(table)
    return {
        schema: glideMetaToJsonSchema(meta),
        ui: glideMetaToUiSchema(meta),
        meta,
    }
}

/**
 * Fetch a single record and coerce it into typed data. Pass `options.meta` to
 * skip a redundant metadata call if you already have it.
 */
export async function loadGlideRecord(
    table: string,
    sysId: string,
    options: LoadRecordOptions = {}
): Promise<LoadRecordResult> {
    const meta = options.meta ?? (await fetchTableMeta(table))
    const record = await fetchRecord(table, sysId, options.view)
    return {
        data: recordToData(record, meta),
        displayValues: recordToDisplayValues(record, meta),
    }
}
