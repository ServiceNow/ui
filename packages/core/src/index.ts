/**
 * `@servicenow/core-components` — adapter-neutral primitives.
 *
 * Most consumers want `@servicenow/react-components` (the React adapter).
 * This package exists for:
 *   - authors of new adapters (Vue / Angular / Solid / vanilla)
 *   - integrations that need the schema walkers or tester helpers without
 *     pulling React in
 */

export type { Tester, UIOptions, WidgetContext } from "./context";
export {
	type AvailableColumn,
	type ChoiceDataBatchVariables,
	type ChoiceDataVariables,
	canonicalDateTime,
	type DeleteRecordOptions,
	deleteRecord,
	type ExecuteFormActionParams,
	type ExecuteFormActionResult,
	executeFormAction,
	type FetchAvailableColumnsVariables,
	type FetchFormDataResult,
	type FieldWriteError,
	type FormActionRecord,
	type FormActionStyle,
	type FormActionsResult,
	type FormActionsVariables,
	type FormQueryVariables,
	fetchAvailableColumns,
	fetchChoiceData,
	fetchChoiceDataBatch,
	fetchFormActions,
	fetchFormData,
	fetchFormLayout,
	fetchListFilterChoiceOptions,
	fetchListFilterChoiceOptionsBatch,
	fetchRecordList,
	fetchReferenceData,
	fetchTableChoiceOptions,
	fetchTableChoiceOptionsBatch,
	type InsertRecordOptions,
	insertRecord,
	isJournalInternalType,
	type RecordListResult,
	type RecordListVariables,
	type ReferenceDataVariables,
	type RunDataLookupParams,
	runDataLookup,
	type SaveListColumnsVariables,
	type SaveRecordOptions,
	type SaveRecordResult,
	type SerializedFormField,
	type SnHttpClient,
	type SnHttpRequestOptions,
	saveListColumns,
	saveRecord,
	serializeFormFields,
	type TableChoiceOptionsBatchVariables,
	type TableChoiceOptionsVariables,
	type UpdateRecordOptions,
	updateRecord,
} from "./glide/api";
export {
	recordValuesToData,
	recordValuesToDisplayValues,
} from "./glide/coerce";
export {
	type HttpMethod,
	type InstanceConfig,
	type InstanceOptions,
	type InstanceRequest,
	type RequestOptions,
	resolveInstanceConfig,
	resolveInstanceUrl,
} from "./glide/config";
export {
	type GlideWriteError,
	type GlideWriteErrorKind,
	GlideWriteFailure,
	throwGlideWriteError,
	toGlideWriteError,
} from "./glide/errors";
export {
	buildFilterQuery,
	DEFAULT_LIST_FILTER_OPERATOR,
	getListFilterOperator,
	isListFilterActive,
	LIST_FILTER_OPERATORS,
	type ListFilter,
	type ListFilterOperator,
	type ListFilterOperatorDef,
	type ListFilters,
	recordMatchesFilters,
} from "./glide/filters";
export {
	type LoadGlideListOptions,
	type LoadGlideListResult,
	loadGlideList,
} from "./glide/list";
export {
	type LoadGlideFormMeta,
	type LoadGlideFormOptions,
	type LoadGlideFormResult,
	loadGlideForm,
	type ToFormMessagesOptions,
	toFormMessages,
} from "./glide/load";
export {
	readSessionMessages,
	SESSION_MESSAGE_HEADERS,
	STRIP_MARKUP_DEFAULT,
	stripMessageHtml,
} from "./glide/messages";
export {
	buildFormQuery,
	NOW_UI_FORM_OPERATION_NAME,
	NOW_UI_FORM_QUERY,
	OPTIONAL_DICTIONARY_FIELDS,
} from "./glide/queries";
export {
	DEPENDENT_KEYWORD,
	type DependentExtension,
	getDependentField,
	getReferenceExtension,
	getReferenceQueryParams,
	getReferenceSelection,
	getReferenceTarget,
	type LookupReferencesOptions,
	lookupReferences,
	REFERENCE_KEYWORD,
	type ReferenceExtension,
	type ReferenceOption,
	type ReferenceQueryParams,
	type ReferenceSelection,
	type ReferenceTarget,
	serializeReferenceChanges,
	toReferenceOption,
} from "./glide/reference";
export {
	formLayoutToJsonSchema,
	formLayoutToUiSchema,
} from "./glide/transform";
/* ─── Glide loader (ServiceNow-specific) ─── */
export type {
	ChoiceDataOption,
	ChoiceDataRetriever,
	DataLookupDefinition,
	DataLookupField,
	DataLookupResult,
	ElementData,
	ElementDictionary,
	FieldMessage,
	FieldNameListEntry,
	FieldState,
	FormLayout,
	FormMessage,
	GraphQLChoiceDataBatchResponse,
	GraphQLChoiceDataResponse,
	GraphQLError,
	GraphQLFieldNameListResponse,
	GraphQLFormLayoutResponse,
	GraphQLRecordListResponse,
	GraphQLReferenceDataResponse,
	ListColumn,
	ListFieldValue,
	ListGroup,
	ListRecord,
	RecordListColumnDef,
	RecordListGroupRow,
	RecordListLayout,
	RecordListLayoutQuery,
	RecordListMetadata,
	RecordListQueryRow,
	RecordValue,
	ReferenceDataRecord,
	ReferenceDataRetriever,
	SectionCell,
	SectionLayout,
	SectionRow,
} from "./glide/types";
export type { WidgetEntry } from "./registry";
export {
	matchFormat,
	matchKeyword,
	matchType,
	matchUiWidget,
	WidgetRegistry,
} from "./registry";
export {
	displayStringOf,
	type FieldLike,
	hasOptions,
	hintOf,
	isDisabled,
	isDisplayMode,
	isEditable,
	isInvalid,
	isReadOnly,
	labelOf,
	type Option,
	optionsOf,
	placeholderOf,
	withOptions,
} from "./schema";
export {
	containsOnlyChars,
	DATA_TYPE_VALIDATORS,
	type TypeValidator,
} from "./validation/dataTypeRules";
export {
	createValidationEngine,
	customFieldRule,
	dataTypeRule,
	type FieldContext,
	type FieldRule,
	type FieldValidateFn,
	type FieldValidateReturn,
	type RuleOutcome,
	toFieldContext,
	type ValidationEngine,
	type ValidationFormMessage,
	type ValidationResult,
	validateForm,
} from "./validation/engine";
export {
	hasValue,
	isEditableField,
	validateFieldValue,
} from "./validation/validate";
export {
	type FieldSpec,
	type UILayout,
	type UISchema,
	type UISection,
	type UISectionCell,
	type UISectionRow,
	walkSchema,
} from "./walk";
