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
