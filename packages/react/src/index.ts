/**
 * Public API of `@servicenow/nui-react`.
 */

/* ─── shared core re-exports for convenience ─── */
export type {
	FieldSpec,
	InstanceConfig,
	InstanceOptions,
	InstanceRequest,
	ListColumn,
	ListFieldValue,
	ListFilter,
	ListFilterOperator,
	ListFilters,
	ListRecord,
	LoadGlideListOptions,
	LoadGlideListResult,
	Option,
	Tester,
	UIOptions,
	UISchema,
	WidgetContext,
	WidgetEntry,
} from "@servicenow/nui-core";
export {
	displayStringOf,
	hasOptions,
	hintOf,
	isDisabled,
	isDisplayMode,
	isEditable,
	isReadOnly,
	labelOf,
	matchFormat,
	matchKeyword,
	matchType,
	matchUiWidget,
	optionsOf,
	placeholderOf,
	resolveInstanceUrl,
	type SnHttpClient,
} from "@servicenow/nui-core";
export * from "./components/Accordion";
export * from "./components/AlertDialog";
export * from "./components/Avatar";
export * from "./components/Badge";
export * from "./components/Button";
export * from "./components/Card";
export * from "./components/Checkbox";
export * from "./components/ContextMenu";
export * from "./components/Dialog";
export * from "./components/DropdownMenu";
export {
	type FieldA11y,
	FieldWrapper,
	type FieldWrapperProps,
	useFieldA11y,
} from "./components/FieldWrapper";
export * from "./components/Heading";
export * from "./components/HoverCard";
export * from "./components/Input";
export * from "./components/NavigationMenu";
export * from "./components/NotificationMessage";
export { NowField, type NowFieldProps } from "./components/NowField";
export {
	type BucketOptions,
	type DeleteEvent,
	type FormActionOverride,
	type FormActionsValue,
	type FormDirtyValue,
	type FormErrorEvent,
	type FormMessageEvent,
	type FormMessageOptions,
	FormMessages,
	type FormMessagesProps,
	type FormOperation,
	type FormResultEvent,
	formActionStyleToVariant,
	type MessageBucket,
	type MessageLevel,
	type MessageOperation,
	type MessagePlacement,
	NowForm,
	NowFormActions,
	type NowFormActionsConfig,
	type NowFormActionsProps,
	type NowFormCancelAction,
	type NowFormCommonProps,
	type NowFormDeleteAction,
	type NowFormProps,
	NowFormProvider,
	type NowFormSchemaProps,
	type NowFormSubmitAction,
	type NowFormSubmitEvent,
	type NowFormTableProps,
	type OfferedPlacement,
	UnknownFieldError,
	useFormActions,
	useFormDirty,
} from "./components/NowForm";
export {
	type ListErrorEvent,
	NowList,
	type NowListCellContext,
	type NowListColumn,
	type NowListColumnsChangeEvent,
	type NowListCommonProps,
	type NowListDataProps,
	type NowListProps,
	type NowListSort,
	type NowListTableProps,
} from "./components/NowList";
export * from "./components/Popover";
export * from "./components/Progress";
export * from "./components/RadioGroup";
export * from "./components/ReadOnlyValue";
export * from "./components/ScrollArea";
export * from "./components/Select";
export * from "./components/Separator";
export * from "./components/Slider";
export * from "./components/Switch";
export * from "./components/Tabs";
export * from "./components/Textarea";
export * from "./components/Toggle";
export * from "./components/Tooltip";
export * from "./components/Typeahead";
export type {
	FormAction,
	FormActionConfirm,
	FormActionContext,
	FormActionMessage,
	FormMode,
} from "./components/unstyled/formActions";
export {
	NowInstanceProvider,
	type NowInstanceProviderProps,
	useInstanceOptions,
} from "./components/unstyled/NowInstanceProvider";
export { useBeforeUnload } from "./hooks/useBeforeUnload";
export {
	type DataLookupUpdates,
	type UseDataLookupOptions,
	type UseDataLookupResult,
	useDataLookup,
} from "./hooks/useDataLookup";
export {
	type UseDependentChoicesOptions,
	type UseDependentChoicesResult,
	useDependentChoices,
} from "./hooks/useDependentChoices";
export { type DirtyCheckResult, useDirtyCheck } from "./hooks/useDirtyCheck";
export {
	type UseGlideActionsOptions,
	type UseGlideActionsState,
	useGlideActions,
} from "./hooks/useGlideActions";
export {
	type DeleteStatus,
	type UseGlideDeleteResult,
	useGlideDelete,
} from "./hooks/useGlideDelete";
export { type UseGlideFormState, useGlideForm } from "./hooks/useGlideForm";
export { type UseGlideListState, useGlideList } from "./hooks/useGlideList";
export {
	type SubmitStatus,
	type UseGlideSubmitResult,
	useGlideSubmit,
} from "./hooks/useGlideSubmit";
export {
	type UseReferenceLookupOptions,
	type UseReferenceLookupResult,
	useReferenceLookup,
} from "./hooks/useReferenceLookup";
export { type ClassValue, cx } from "./lib/cx";
export {
	clearWidgets,
	dispatchWidget,
	registerWidget,
	setFallbackWidget,
} from "./registry";
export type { ReactWidget } from "./widget-types";
export { registerDefaultWidgets } from "./widgets/index";
