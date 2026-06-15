/**
 * Public API of `@servicenow/now-schema-ui-ink`.
 *
 * Side-effect on import: registers the default widget catalog (the Ink
 * equivalent of the React adapter's catalog). Import this package once
 * before rendering a <NowSchemaForm>.
 */

import { registerDefaultWidgets } from "./widgets/index";

registerDefaultWidgets();

export type {
	FieldSpec,
	Option,
	Tester,
	UIOptions,
	UISchema,
	WidgetContext,
	WidgetEntry,
} from "@servicenow/now-schema-ui-core";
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
	type SnHttpClient,
	setHttpClient,
} from "@servicenow/now-schema-ui-core";
export {
	FieldWrapper,
	type FieldWrapperProps,
} from "./components/FieldWrapper";
export {
	type FormContextValue,
	useFormContext,
} from "./components/FormContext";
export {
	NowList,
	type NowListColumn,
	type NowListProps,
} from "./components/NowList";
export {
	NowSchemaField,
	type NowSchemaFieldProps,
	type NowSchemaFieldRenderContext,
} from "./components/NowSchemaField";
export {
	NowSchemaForm,
	type NowSchemaFormProps,
} from "./components/NowSchemaForm";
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
