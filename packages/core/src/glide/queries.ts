/**
 * GraphQL operation for fetching form layout + record from a ServiceNow
 * instance. POST to `/api/now/graphql`.
 *
 * The SDL below is lifted (and trimmed) from sn-scripting-environment's
 * `formLayoutDataSource.js` (`QUERY_FRAGMENT` constant — see:
 *   sn-scripting-environment/src/main/sn/clientScript/dataProviders/
 *     dataSources/formLayoutDataSource.js
 * ). That file is the canonical upstream definition of the `formLayout`
 * field selection.
 *
 * Why we don't reuse the full `snFormDataConnected` persisted query from
 * sn-form:
 *   - `snFormDataConnected` is composed at runtime from 15+ data-source
 *     fragments (header, action, attachment, ribbon, sidebar, ...). There
 *     is no single SDL file to import.
 *   - We only render form layout + values in v1; the other ~14 fragments
 *     are wasted bytes for our use case.
 *
 * What we keep vs. drop from the upstream fragment:
 *   - Kept: baseTable/table/sysId, isValidRecord/canReadRecord/lastErrorMessage,
 *           recordMetadata.modCount (for save-conflict detection),
 *           formMessages/fieldMessages, sectionLayout (so the renderer can
 *           group fields), recordValues + valuesList, elementsData with
 *           dictionary + Choice/Reference/Value polymorphic spreads.
 *   - Dropped: catalog variables, related lists, formatters, annotations,
 *              field styles/states, highlightedValueStyle, fieldRegexPattern,
 *              fieldNowAssistContextMenu, domainSeparation, formSettings,
 *              formTabs, ~14 type-specific GlideLayout_*ElementType fragments
 *              for widgets we don't render (PhoneNumber, Currency, HTML,
 *              FileAttachment, SlushBucket, etc.).
 *
 * TODO(sdl): As we add features (related lists, validators, ui policies,
 * client scripts, ribbon), re-extract or expand each section in place.
 * When upstream `formLayoutDataSource.js` changes its field selection
 * (rare), re-extract from the source file linked above.
 */

export const NOW_SCHEMA_UI_FORM_OPERATION_NAME = 'nowSchemaUiForm'

/**
 * Dictionary fields newer than the oldest instance schema we support. These
 * are requested when available but stripped on a `FieldUndefined` retry, so
 * an older instance that lacks the field degrades gracefully instead of
 * failing the whole query.
 */
export const OPTIONAL_DICTIONARY_FIELDS = ['readOnlyOption'] as const

/**
 * Build the form query. `omitFields` drops the named (optional) dictionary
 * fields from the selection — used to retry against instances whose schema
 * predates them. See {@link OPTIONAL_DICTIONARY_FIELDS}.
 */
export function buildFormQuery(omitFields: readonly string[] = []): string {
    const optionalDictionarySelection = OPTIONAL_DICTIONARY_FIELDS.filter(
        (f) => !omitFields.includes(f)
    )
        .map((f) => `                        ${f}`)
        .join('\n')

    return NOW_SCHEMA_UI_FORM_QUERY_TEMPLATE.replace(
        '__OPTIONAL_DICTIONARY_FIELDS__',
        optionalDictionarySelection
    )
}

const NOW_SCHEMA_UI_FORM_QUERY_TEMPLATE = /* GraphQL */ `
    query nowSchemaUiForm(
        $table: String!
        $view: String
        $sysId: String
        $query: String
        $parentTable: String
        $parentRecordSysId: String
        $expandGlideVars: Boolean
        $skipRelatedListEval: Boolean
    ) {
        GlideLayout_Query {
            formLayout(
                table: $table
                view: $view
                sysId: $sysId
                query: $query
                parentTable: $parentTable
                parentRecordSysId: $parentRecordSysId
                expandGlideVars: $expandGlideVars
                skipRelatedListEval: $skipRelatedListEval
            ) {
                baseTable
                table
                sysId
                isValidRecord
                canReadRecord
                lastErrorMessage
                recordMetadata {
                    modCount
                }
                formMessages {
                    message
                    level
                }
                fieldMessages {
                    elementId
                    fieldMessages {
                        type
                        message
                    }
                }
                sectionLayout {
                    sysId
                    caption
                    captionDisplay
                    rows {
                        fields
                    }
                }
                recordValues {
                    name
                    value
                    displayValue
                    valuesList {
                        value
                        displayValue
                    }
                }
                elementsData {
                    name: elementName
                    dictionary: dictionaryData {
                        type: dictionaryType
                        name
                        label
                        fieldHint
                        canWrite
                        canRead
                        canCreate
                        internalType
                        isMandatory
                        sys_readonly: sysReadonly
                        attributes {
                            name
                            value
                        }
                        scope
                        schemaTableName
                        maxLength
__OPTIONAL_DICTIONARY_FIELDS__
                    }
                    ... on GlideLayout_ChoiceElementType {
                        choices {
                            displayValue
                            value
                        }
                        reference
                        referenceKey
                    }
                    ... on GlideLayout_ReferenceElementType {
                        reference
                        referenceKey
                    }
                    ... on GlideLayout_ValueElementType {
                        maxLength
                        defaultRows
                    }
                }
            }
        }
    }
`

/**
 * The default query string, with all optional dictionary fields included.
 * Prefer {@link buildFormQuery} when you need to omit fields for a fallback.
 */
export const NOW_SCHEMA_UI_FORM_QUERY = buildFormQuery()

/* ─── reference field typeahead ─── */

export const SN_REFERENCE_DATA_OPERATION_NAME = 'snRecordReferenceConnected'

/**
 * `referenceDataRetriever` — server-side reference lookup for a (table,
 * field) pair. Mirrors the operation the platform's reference field uses.
 *
 * The server resolves the field's reference target table and applies its
 * reference qualifier automatically from `tableName` + `fieldName`; the
 * `chars` argument is the typed search text. ServiceNow honors a leading
 * `*` in `chars` as a "contains" search (otherwise it's "starts with").
 *
 * Returns two lists: `referenceRecentDataList` (recently selected) and
 * `referenceDataList` (matches for `chars`). Each record carries its
 * `sysId`, the display value (`referenceKeyValue`), and the extra columns
 * the platform chose to surface (`referenceData` key/value pairs).
 */
export const SN_REFERENCE_DATA_QUERY = /* GraphQL */ `
    query snRecordReferenceConnected(
        $table: String!
        $field: String!
        $sys_id: String
        $encodedRecord: String
        $serializedChanges: String
        $chars: String!
        $ignoreRefQual: Glide_Boolean
        $paginationLimit: Int
        $paginationOffset: Int
        $sortBy: String
        $referenceKey: String
        $overrideReferenceTable: String
        $query: String
        $orderByDisplayColumn: Glide_Boolean
    ) {
        GlideLayout_Query {
            referenceDataRetriever(
                tableName: $table
                fieldName: $field
                encodedRecord: $encodedRecord
                serializedChanges: $serializedChanges
                pagination: { limit: $paginationLimit offset: $paginationOffset }
                ignoreTotalCount: true
                sysId: $sys_id
                chars: $chars
                sysparm_ignore_ref_qual: $ignoreRefQual
                sortBy: $sortBy
                sysparm_ref_override: $overrideReferenceTable
                query: $query
                orderByDisplayColumn: $orderByDisplayColumn
                referenceKey: $referenceKey
            ) {
                totalCount
                recentCount
                matchesCount
                referenceRecentDataList {
                    sysId
                    referenceKeyValue
                    referenceData {
                        key
                        value
                    }
                }
                referenceDataList {
                    sysId
                    referenceKeyValue
                    referenceData {
                        key
                        value
                    }
                }
            }
        }
    }
`
