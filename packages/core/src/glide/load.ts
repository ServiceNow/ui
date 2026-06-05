/**
 * High-level loader for Glide form data.
 *
 *     const result = await loadGlideForm('sys_user', sysId)
 *     // result.schema   — JSONSchema7
 *     // result.ui       — UISchema with .layout.sections populated
 *     // result.data     — typed record values
 *     // result.displayValues — per-field resolved labels
 *     // result.meta     — modCount + auth flags + last error
 *     // result.formMessages / result.fieldMessages — server-pushed UI state
 *
 * Single GraphQL round-trip (`nowSchemaUiForm` op). Replaces the previous
 * `loadGlideSchema` + `loadGlideRecord` pair, which required two REST
 * calls — that data is all in one response now.
 *
 * Drop down to `fetchFormLayout` / `recordValuesToData` / transformers
 * directly if you need finer control over the pipeline.
 */

import type { JSONSchema7 } from 'json-schema'
import { fetchFormLayout, type FormQueryVariables } from './api'
import { recordValuesToData, recordValuesToDisplayValues } from './coerce'
import { formLayoutToJsonSchema, formLayoutToUiSchema, type UISchema } from './transform'
import type { FieldMessage, FormMessage } from './types'

export type LoadGlideFormResult = {
    schema: JSONSchema7
    ui: UISchema
    data: Record<string, unknown>
    displayValues: Record<string, string>
    meta: LoadGlideFormMeta
    formMessages: FormMessage[]
    fieldMessages: FieldMessage[]
}

export type LoadGlideFormMeta = {
    sysId: string
    /** Optimistic-concurrency token. Send back on save to detect write conflicts. */
    modCount: number
    baseTable: string
    canRead: boolean
    isValid: boolean
    lastErrorMessage: string
}

export type LoadGlideFormOptions = Omit<FormQueryVariables, 'table' | 'sysId'>

/**
 * Fetch the schema + layout + record values for a Glide table (and
 * optionally a record). Omit `sysId` to request the empty form layout
 * (useful for "show me the shape" previews).
 */
export async function loadGlideForm(
    table: string,
    sysId?: string,
    options: LoadGlideFormOptions = {}
): Promise<LoadGlideFormResult> {
    const layout = await fetchFormLayout({ table, sysId, ...options })

    return {
        schema: formLayoutToJsonSchema(layout),
        ui: formLayoutToUiSchema(layout),
        data: recordValuesToData(layout.recordValues, layout.elementsData),
        displayValues: recordValuesToDisplayValues(layout.recordValues),
        meta: {
            sysId: layout.sysId,
            modCount: layout.recordMetadata?.modCount ?? 0,
            baseTable: layout.baseTable,
            canRead: layout.canReadRecord,
            isValid: layout.isValidRecord,
            lastErrorMessage: layout.lastErrorMessage,
        },
        formMessages: layout.formMessages ?? [],
        fieldMessages: layout.fieldMessages ?? [],
    }
}
