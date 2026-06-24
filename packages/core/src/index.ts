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
	type FormQueryVariables,
	fetchFormLayout,
	fetchRecordList,
	fetchReferenceData,
	type RecordListResult,
	type RecordListVariables,
	type ReferenceDataVariables,
	type SnHttpClient,
	setHttpClient,
	updateRecord,
} from "./glide/api";
export {
	recordValuesToData,
	recordValuesToDisplayValues,
} from "./glide/coerce";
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
} from "./glide/load";
export {
	buildFormQuery,
	NOW_SCHEMA_UI_FORM_OPERATION_NAME,
	NOW_SCHEMA_UI_FORM_QUERY,
	OPTIONAL_DICTIONARY_FIELDS,
} from "./glide/queries";
export {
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
	ElementData,
	ElementDictionary,
	FieldMessage,
	FormLayout,
	FormMessage,
	GraphQLError,
	GraphQLFormLayoutResponse,
	GraphQLRecordListResponse,
	GraphQLReferenceDataResponse,
	ListColumn,
	ListFieldValue,
	ListRecord,
	RecordListColumnDef,
	RecordListLayout,
	RecordListLayoutQuery,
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
	hasOptions,
	hintOf,
	isDisabled,
	isDisplayMode,
	isEditable,
	isReadOnly,
	labelOf,
	type Option,
	optionsOf,
	placeholderOf,
} from "./schema";
export {
	type FieldSpec,
	type UILayout,
	type UISchema,
	type UISection,
	type UISectionCell,
	type UISectionRow,
	walkSchema,
} from "./walk";
