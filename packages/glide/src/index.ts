/**
 * Public surface of the Glide loader module.
 *
 * Two paths:
 *
 *   High-level (typical):
 *     import { loadGlideSchema, loadGlideRecord } from '@servicenow/now-schema-ui-glide'
 *
 *   Low-level (when you want finer control):
 *     import {
 *       fetchTableMeta, fetchRecord, updateRecord,
 *       glideMetaToJsonSchema, glideMetaToUiSchema,
 *       recordToData, recordToDisplayValues,
 *     } from '@servicenow/now-schema-ui-glide'
 */

export { fetchTableMeta, fetchRecord, updateRecord } from './api'
export { glideMetaToJsonSchema, glideMetaToUiSchema, type UISchema } from './transform'
export { recordToData, recordToDisplayValues } from './coerce'
export {
    loadGlideSchema,
    loadGlideRecord,
    type LoadSchemaResult,
    type LoadRecordResult,
    type LoadRecordOptions,
} from './load'
