/**
 * `@servicenow/now-schema-ui-core` — adapter-neutral primitives.
 *
 * Most consumers want `@servicenow/now-schema-ui-react` (the React adapter).
 * This package exists for:
 *   - authors of new adapters (Vue / Angular / Solid / vanilla)
 *   - integrations that need the schema walkers or tester helpers without
 *     pulling React in
 */

export type { WidgetContext, UIOptions, Tester } from './context'
export { WidgetRegistry, matchType, matchFormat, matchUiWidget, matchKeyword } from './registry'
export type { WidgetEntry } from './registry'
export {
    labelOf,
    hintOf,
    placeholderOf,
    isReadOnly,
    isDisabled,
    optionsOf,
    hasOptions,
    type Option,
} from './schema'
export { walkSchema, type FieldSpec, type UISchema } from './walk'

/* ─── Glide loaders (ServiceNow-specific) ─── */
export type {
    GlideChoice,
    GlideColumnMeta,
    GlideTableMeta,
    GlideFieldValue,
    GlideRecord,
} from './glide/types'
export { fetchTableMeta, fetchRecord, updateRecord } from './glide/api'
export { recordToData, recordToDisplayValues } from './glide/coerce'
export { glideMetaToJsonSchema, glideMetaToUiSchema } from './glide/transform'
export {
    loadGlideSchema,
    loadGlideRecord,
    type LoadSchemaResult,
    type LoadRecordResult,
    type LoadRecordOptions,
} from './glide/load'
