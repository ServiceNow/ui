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
export {
    walkSchema,
    type FieldSpec,
    type UISchema,
    type UILayout,
    type UISection,
    type UISectionRow,
    type UISectionCell,
} from './walk'

/* ─── Glide loader (ServiceNow-specific) ─── */
export type {
    FormLayout,
    SectionLayout,
    SectionRow,
    SectionCell,
    ElementData,
    ElementDictionary,
    RecordValue,
    FormMessage,
    FieldMessage,
    GraphQLFormLayoutResponse,
    GraphQLError,
    ListFieldValue,
    ListRecord,
    ListColumn,
    GraphQLRecordListResponse,
    RecordListLayout,
    RecordListColumnDef,
    RecordListLayoutQuery,
    RecordListQueryRow,
    GraphQLReferenceDataResponse,
    ReferenceDataRetriever,
    ReferenceDataRecord,
} from './glide/types'
export {
    fetchFormLayout,
    updateRecord,
    fetchRecordList,
    fetchReferenceData,
    setHttpClient,
    type SnHttpClient,
    type FormQueryVariables,
    type RecordListVariables,
    type RecordListResult,
    type ReferenceDataVariables,
} from './glide/api'
export {
    REFERENCE_KEYWORD,
    getReferenceExtension,
    getReferenceTarget,
    getReferenceSelection,
    getReferenceQueryParams,
    lookupReferences,
    serializeReferenceChanges,
    toReferenceOption,
    type ReferenceExtension,
    type ReferenceTarget,
    type ReferenceSelection,
    type ReferenceOption,
    type ReferenceQueryParams,
    type LookupReferencesOptions,
} from './glide/reference'
export { recordValuesToData, recordValuesToDisplayValues } from './glide/coerce'
export { formLayoutToJsonSchema, formLayoutToUiSchema } from './glide/transform'
export {
    loadGlideForm,
    type LoadGlideFormResult,
    type LoadGlideFormMeta,
    type LoadGlideFormOptions,
} from './glide/load'
export {
    loadGlideList,
    type LoadGlideListResult,
    type LoadGlideListOptions,
} from './glide/list'
export {
    NOW_SCHEMA_UI_FORM_OPERATION_NAME,
    NOW_SCHEMA_UI_FORM_QUERY,
    buildFormQuery,
    OPTIONAL_DICTIONARY_FIELDS,
} from './glide/queries'
