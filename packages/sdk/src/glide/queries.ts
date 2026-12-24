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
 *           dictionary + Choice/Reference/Value polymorphic spreads, and the
 *           dependent-field metadata (dictionary.dependentField/dependentTable
 *           plus reference dependent/dependentOnField) so dependent choices and
 *           reference fields can scope their options to a controlling field,
 *           encodedRecord (the form's serialized state — needed by the data
 *           lookup + reference-qualifier calls), and a sibling
 *           GlideDataLookupQuery_Query.dataLookup selection that lists which
 *           fields are driven by data-lookup definitions (impact/urgency →
 *           priority, etc.) so the form can recompute them on change.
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

/** @internal GraphQL operation name — transport-level. */
export const NOW_UI_FORM_OPERATION_NAME = "nowUiForm";

/**
 * Dictionary fields newer than the oldest instance schema we support. These
 * are requested when available but stripped on a `FieldUndefined` retry, so
 * an older instance that lacks the field degrades gracefully instead of
 * failing the whole query.
 *
 * @internal Query-selection detail.
 */
export const OPTIONAL_DICTIONARY_FIELDS = ["readOnlyOption"] as const;

/**
 * Build the form query. `omitFields` drops the named (optional) dictionary
 * fields from the selection — used to retry against instances whose schema
 * predates them. See {@link OPTIONAL_DICTIONARY_FIELDS}.
 *
 * @internal Query-string builder — transport-level.
 */
export function buildFormQuery(omitFields: readonly string[] = []): string {
	const optionalDictionarySelection = OPTIONAL_DICTIONARY_FIELDS.filter(
		(f) => !omitFields.includes(f),
	)
		.map((f) => `                        ${f}`)
		.join("\n");

	return NOW_UI_FORM_QUERY_TEMPLATE.replace(
		"__OPTIONAL_DICTIONARY_FIELDS__",
		optionalDictionarySelection,
	);
}

/**
 * Field selection for one UI action on the `GlideUIAction_Query.uiActions`
 * backend (verified against a live instance). `name` is the action verb
 * (`resolve_incident`, `sysverb_ws_save`); `label` is the button text; `style`
 * is `unstyled` / `primary` / `destructive`; `hasClientScript` marks a client
 * action (its script runs in the browser, not on the server).
 */
const UI_ACTION_FIELDS = /* GraphQL */ `
                sysId
                name
                label
                order
                type
                style
                hint
                hasClientScript`;

/**
 * The `GlideUIAction_Query.uiActions` root selection — shared by the standalone
 * {@link SN_FORM_ACTIONS_QUERY} and the combined form query, so both send an
 * identical action sub-query. Assumes the enclosing operation declares
 * `$table` / `$view` / `$sysId` / `$query` / `$encodedRecord`. The server
 * evaluates each UI Action's condition + ACLs against the record (decoding
 * `encodedRecord` + `query` to seed a draft for new records) and returns only
 * the actions the user may run, grouped into `formButtons` / `formMenuItems`.
 */
const UI_ACTIONS_ROOT_SELECTION = /* GraphQL */ `
        GlideUIAction_Query {
            uiActions(
                table: $table
                view: $view
                sysId: $sysId
                query: $query
                encodedRecord: $encodedRecord
            ) {
                formButtons {${UI_ACTION_FIELDS}
                }
                formMenuItems {${UI_ACTION_FIELDS}
                }
            }
        }`;

const NOW_UI_FORM_QUERY_TEMPLATE = /* GraphQL */ `
    query nowUiForm(
        $table: String!
        $view: String
        $layoutSysId: String
        $sysId: String
        $query: String
        $encodedRecord: String
        $parentTable: String
        $parentRecordSysId: String
        $expandGlideVars: Boolean
        $skipRelatedListEval: Boolean
    ) {
        GlideLayout_Query {
            formLayout(
                table: $table
                view: $view
                sysId: $layoutSysId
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
                encodedRecord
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
                fieldStates {
                    name
                    mandatory
                    readonly
                    hidden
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
                        dependentField
                        dependentTable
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
                    ... on GlideLayout_RadioElementType {
                        choices: radioChoices {
                            displayValue
                            value
                        }
                    }
                    ... on GlideLayout_ReferenceElementType {
                        reference
                        referenceKey
                        dependent
                        dependentOnField
                    }
                    ... on GlideLayout_ValueElementType {
                        maxLength
                        defaultRows
                    }
                }
            }
        }
        GlideDataLookupQuery_Query {
            dataLookup(table: $table) {
                fields {
                    field
                    definitions {
                        name
                        sysId
                    }
                }
            }
        }
${UI_ACTIONS_ROOT_SELECTION}
    }
`;

/**
 * The default query string, with all optional dictionary fields included.
 * Prefer {@link buildFormQuery} when you need to omit fields for a fallback.
 *
 * @internal Transport-level.
 */
export const NOW_UI_FORM_QUERY = buildFormQuery();

/* ─── reference field typeahead ─── */

/** @internal Transport-level GraphQL operation constant — unreachable from the public barrel. */
export const SN_REFERENCE_DATA_OPERATION_NAME = "snRecordReferenceConnected";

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
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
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
`;

/* ─── dependent choice list ─── */

/** @internal Transport-level GraphQL operation constant — unreachable from the public barrel. */
export const SN_CHOICE_DATA_OPERATION_NAME = "nowUiChoiceData";

/**
 * Operation name for the batched form of {@link SN_CHOICE_DATA_QUERY} (see
 * {@link fetchChoiceDataBatch}), which aliases one `choiceDataRetriever`
 * selection per field into a single request. That query is built dynamically
 * per call (the field list varies), so — unlike the other operations here —
 * there's no single `SN_CHOICE_DATA_BATCH_QUERY` constant to pair it with.
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
 */
export const SN_CHOICE_DATA_BATCH_OPERATION_NAME = "nowUiChoiceDataBatch";

/**
 * `choiceDataRetriever` — server-side choice list for a (table, field) pair,
 * filtered by the controlling field's value for dependent choice fields (e.g.
 * `incident.subcategory` scoped by `category`). Mirrors the operation the
 * platform's choice field uses to refresh options when its controlling field
 * changes.
 *
 * The controlling field's current value rides in `serializedChanges` as a JSON
 * object of field name → value (e.g. `{"category":"software"}`), so the server
 * evaluates the dependency against the in-progress edit rather than only the
 * saved record. Returns the filtered `choice` list ({@link ChoiceDataOption}).
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
 */
export const SN_CHOICE_DATA_QUERY = /* GraphQL */ `
    query nowUiChoiceData(
        $table: String!
        $field: String!
        $sysId: String
        $serializedChanges: String
    ) {
        GlideLayout_Query {
            choiceDataRetriever(
                tableName: $table
                fieldName: $field
                sysId: $sysId
                serializedChanges: $serializedChanges
            ) {
                choice {
                    value
                    label
                }
            }
        }
    }
`;

/** @internal Transport-level GraphQL operation constant — unreachable from the public barrel. */
export const SN_USER_LANGUAGE_OPERATION_NAME = "nowUiUserLanguage";

/**
 * The session user's language (such as `en` or `ja`). The `sys_choice` lookups
 * use it to keep one translation of each choice.
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
 */
export const SN_USER_LANGUAGE_QUERY = /* GraphQL */ `
    query nowUiUserLanguage {
        GlideDomain_Query {
            user {
                language
            }
        }
    }
`;

/** @internal Transport-level GraphQL operation constant — unreachable from the public barrel. */
export const SN_DECIMAL_SEPARATOR_OPERATION_NAME = "nowUiDecimalSeparator";

/**
 * The session user's decimal separator (`.` or `,`), which the server expects
 * in a display-value write.
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
 */
export const SN_DECIMAL_SEPARATOR_QUERY = /* GraphQL */ `
    query nowUiDecimalSeparator {
        GlideClientScriptingEnvironment_Query {
            ClientScriptingEnvironment_Globals {
                g_decimal_separator
            }
        }
    }
`;

/* ─── form UI actions ─── */

/** @internal Transport-level GraphQL operation constant — unreachable from the public barrel. */
export const SN_FORM_ACTIONS_OPERATION_NAME = "nowUiFormActions";
/** @internal Transport-level GraphQL operation constant — unreachable from the public barrel. */
export const SN_FORM_TRIGGERS_OPERATION_NAME = "nowUiFormTriggers";

/**
 * Standalone `uiActions` query — the same action root the combined form query
 * embeds ({@link UI_ACTIONS_ROOT_SELECTION}), wrapped in its own operation for
 * callers that fetch actions on their own (e.g. `useGlideActions`).
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
 */
export const SN_FORM_ACTIONS_QUERY = /* GraphQL */ `
    query nowUiFormActions(
        $table: String!
        $view: String
        $sysId: String
        $query: String
        $encodedRecord: String
    ) {
${UI_ACTIONS_ROOT_SELECTION}
    }
`;

/**
 * Field selection for the alternate `GlideLitActions_Query.getFormActions`
 * backend (newer Lit-based instances). Field names differ from `uiActions`:
 * `name` is the label, `actionName` the verb, `isClient` the client flag,
 * `variant` the style.
 */
const LIT_ACTION_FIELDS = /* GraphQL */ `
                id
                name
                actionName
                order
                hint
                isClient
                variant`;

/**
 * Fallback for instances that expose the Lit `getFormActions` backend instead
 * of `uiActions`. Grouped server-side into `buttons` / `contextMenuItems` /
 * `relatedLinks`.
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
 */
export const SN_FORM_TRIGGERS_QUERY = /* GraphQL */ `
    query nowUiFormTriggers(
        $table: String!
        $view: String
        $sysId: String
        $query: String
        $encodedRecord: String
    ) {
        GlideLitActions_Query {
            getFormActions(
                table: $table
                view: $view
                sysId: $sysId
                query: $query
                encodedRecord: $encodedRecord
            ) {
                buttons {${LIT_ACTION_FIELDS}
                }
                contextMenuItems {${LIT_ACTION_FIELDS}
                }
                relatedLinks {${LIT_ACTION_FIELDS}
                }
            }
        }
    }
`;

/* ─── record list (GlideListLayout) ─── */

/** @internal Transport-level GraphQL operation constant — unreachable from the public barrel. */
export const SN_RECORD_LIST_OPERATION_NAME = "nowUiRecordList";
/** @internal Transport-level GraphQL operation constant — unreachable from the public barrel. */
export const SN_RECORD_LIST_GROUPED_OPERATION_NAME = "nowUiRecordListGrouped";

/**
 * GraphQL type name of the *grouped* row in the `queryRows` union. When the
 * query carries a `GROUPBY{field}` clause, `queryRows` returns rows of this
 * type instead of the per-record leaf `GlideListLayout_QueryRowType` — each one
 * an aggregate bucket (`value`/`displayValue`/`count`) whose nested `query`
 * holds the group's leaf rows.
 *
 * NOTE(verify): confirmed against a sample *response* but not against the
 * schema's type name. Because the grouped fragment lives only in
 * {@link SN_RECORD_LIST_GROUPED_QUERY} (sent only when a caller asks to group),
 * an incorrect name here can only fail grouped requests — the ungrouped list
 * query is untouched. If grouping errors with a GraphQL "unknown type"
 * message, correct this constant.
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
 */
export const GROUP_ROW_TYPENAME = "GlideListLayout_GroupedQueryRowType";

/** Shared selection for a single leaf record row (used grouped + ungrouped). */
const LEAF_ROW_SELECTION = /* GraphQL */ `
        className
        uniqueId
        displayValue
        rowData {
            columnName
            columnData {
                displayValue
                value
                recordClassName
                referenceKeySysId
            }
        }
`;

/**
 * `getListLayout` — the GraphQL list backend the platform's Workspace list
 * uses (operation `nowRecordListConnected`), trimmed to what we render: the
 * column metadata (`allColumns`) and the rows (`layoutQuery.queryRows`).
 *
 * Dropped from the platform query: globals/user/modals/notifications,
 * declarative actions, highlighted values, live lists, tags, and the DB-view
 * plumbing — none of which the list component needs. Grouping is handled by a
 * separate query ({@link SN_RECORD_LIST_GROUPED_QUERY}).
 *
 * Ordering + filtering ride in the `query` arg as a sysparm-encoded string
 * (e.g. `active=true^ORDERBYDESCsys_updated_on`), same as the REST Table API;
 * `count` is the total match count, `uniqueId` is each row's sys_id.
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
 */
export const SN_RECORD_LIST_QUERY = /* GraphQL */ `
    query nowUiRecordList(
        $table: String!
        $columns: String
        $query: String
        $fixedQuery: String
        $limit: Int
        $offset: Int
        $view: String
        $queryCategory: String
    ) {
        GlideListLayout_Query {
            getListLayout(
                table: $table
                columns: $columns
                query: $query
                fixedQuery: $fixedQuery
                limit: $limit
                offset: $offset
                view: $view
                queryCategory: $queryCategory
                runHighlightedValuesQuery: false
            ) {
                tableLabel
                allColumns {
                    columnName
                    internalType
                    columnData {
                        label
                        fullLabel
                        internalType
                        isSortable
                        isGroupable
                        isChoice
                        referenceDisplayName
                        tableName
                    }
                }
                layoutQuery {
                    table
                    count
                    orderByColumn
                    orderByIsDescending
                    queryRows {
                        ... on GlideListLayout_QueryRowType {${LEAF_ROW_SELECTION}}
                    }
                }
            }
        }
    }
`;

/**
 * Grouped variant of {@link SN_RECORD_LIST_QUERY}. Identical request args —
 * grouping is driven by a `GROUPBY{field}` clause folded into the `query`
 * string — but the row selection adds the {@link GROUP_ROW_TYPENAME} fragment:
 * each grouped row carries the bucket's `value`/`displayValue`, its true
 * server-side `count` (across every matching row, not just the page), and the
 * group's leaf records under `query`. The leaf fragment is kept too, so a
 * mixed/ungrouped response still parses.
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
 */
export const SN_RECORD_LIST_GROUPED_QUERY = /* GraphQL */ `
    query nowUiRecordListGrouped(
        $table: String!
        $columns: String
        $query: String
        $fixedQuery: String
        $limit: Int
        $offset: Int
        $view: String
        $queryCategory: String
    ) {
        GlideListLayout_Query {
            getListLayout(
                table: $table
                columns: $columns
                query: $query
                fixedQuery: $fixedQuery
                limit: $limit
                offset: $offset
                view: $view
                queryCategory: $queryCategory
                runHighlightedValuesQuery: false
            ) {
                tableLabel
                metadata {
                    isGrouped
                    groupedColumn
                    groupByDisplayValue
                }
                allColumns {
                    columnName
                    internalType
                    columnData {
                        label
                        fullLabel
                        internalType
                        isSortable
                        isGroupable
                        isChoice
                        referenceDisplayName
                        tableName
                    }
                }
                layoutQuery {
                    table
                    count
                    groupCount
                    orderByColumn
                    orderByIsDescending
                    queryRows {
                        ... on GlideListLayout_QueryRowType {${LEAF_ROW_SELECTION}}
                        ... on ${GROUP_ROW_TYPENAME} {
                            displayValue
                            value
                            field
                            aggregateQuery
                            groupChoiceTable
                            count
                            query {${LEAF_ROW_SELECTION}}
                        }
                    }
                }
            }
        }
    }
`;

/* ─── available columns picker (fieldNameListDataRetriever) ─── */

/** @internal Transport-level GraphQL operation constant — unreachable from the public barrel. */
export const SN_FIELD_NAME_LIST_OPERATION_NAME = "snListSelector";

/**
 * `fieldNameListDataRetriever` — every field available on a table, independent
 * of what the current list layout displays. The table rides in as
 * `referenceFieldTableName`, with `tableName` sent blank — see
 * {@link fetchAvailableColumns} in `api.ts`.
 *
 * @internal Transport-level GraphQL operation constant — unreachable from the public barrel.
 */
export const SN_FIELD_NAME_LIST_QUERY = /* GraphQL */ `
    query snListSelector(
        $tableName: String!
        $referenceFieldTableName: String!
        $allowExtendedFields: Boolean
    ) {
        GlideLayout_Query {
            fieldNameListDataRetriever(
                tableName: $tableName
                referenceFieldTableName: $referenceFieldTableName
                allowExtendedFields: $allowExtendedFields
            ) {
                fieldGlideList {
                    fieldNameData {
                        value
                        displayValue: label
                        isFieldReferenceType
                        referenceDataKey
                    }
                }
            }
        }
    }
`;
