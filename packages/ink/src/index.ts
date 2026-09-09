/**
 * Public API of `@servicenow/ink-components`.
 *
 * Side-effect on import: registers the default widget catalog (the Ink
 * equivalent of the React adapter's catalog). Import this package once
 * before rendering a <NowForm>.
 */

import { registerDefaultWidgets } from "./widgets/index";

registerDefaultWidgets();

export type {
	FieldSpec,
	InstanceConfig,
	InstanceRequest,
	Option,
	Tester,
	UIOptions,
	UISchema,
	WidgetContext,
	WidgetEntry,
} from "@servicenow/core-components";
/* ─── shared core re-exports for convenience ─── */
export {
	hasOptions,
	hintOf,
	isDisabled,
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
} from "@servicenow/core-components";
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
/* ─── widget registry (escape hatch for custom widgets) ─── */
export {
	clearWidgets,
	dispatchWidget,
	registerWidget,
	setFallbackWidget,
} from "./registry";
export type {
	InkFieldState,
	InkWidget,
	InkWidgetContext,
} from "./widget-types";
export { registerDefaultWidgets } from "./widgets/index";
