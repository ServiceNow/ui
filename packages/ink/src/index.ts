/**
 * Public API of `@servicenow/ui-ink`.
 */

export type {
	FieldSpec,
	InstanceConfig,
	InstanceRequest,
	Option,
	UIOptions,
	UISchema,
	WidgetContext,
} from "@servicenow/ui-sdk";
/* ─── shared core re-exports for convenience ─── */
export {
	hasOptions,
	hintOf,
	isDisabled,
	isReadOnly,
	labelOf,
	optionsOf,
	placeholderOf,
	resolveInstanceUrl,
	type SnHttpClient,
} from "@servicenow/ui-sdk";
export {
	FieldWrapper,
	type FieldWrapperProps,
} from "./components/FieldWrapper";
export {
	type FormContextValue,
	useFormContext,
} from "./components/FormContext";
export {
	InstanceProvider,
	type InstanceProviderProps,
	useInstanceOptions,
} from "./components/InstanceProvider";
export {
	NowField,
	type NowFieldProps,
	type NowFieldRenderContext,
} from "./components/NowField";
export {
	NowForm,
	type NowFormProps,
	type NowFormSubmitEvent,
} from "./components/NowForm";
export {
	NowList,
	type NowListColumn,
	type NowListProps,
} from "./components/NowList";
/* ─── glide hooks (auto-wired by table mode; exported for manual use) ─── */
export { type UseGlideFormState, useGlideForm } from "./hooks/useGlideForm";
export {
	type ListSort,
	type UseGlideListOptions,
	type UseGlideListState,
	useGlideList,
} from "./hooks/useGlideList";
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
export type {
	InkFieldState,
	InkWidget,
	InkWidgetContext,
} from "./widget-types";
