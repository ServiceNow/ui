/**
 * Public API of `@servicenow/now-schema-ui-ink`.
 *
 * Side-effect on import: registers the default widget catalog (the Ink
 * equivalent of the React adapter's catalog). Import this package once
 * before rendering a <NowSchemaForm>.
 */

import { registerDefaultWidgets } from "./widgets/index";

registerDefaultWidgets();

export {
	NowSchemaForm,
	type NowSchemaFormProps,
} from "./components/NowSchemaForm";
export {
	NowSchemaField,
	type NowSchemaFieldProps,
	type NowSchemaFieldRenderContext,
} from "./components/NowSchemaField";
export {
	FieldWrapper,
	type FieldWrapperProps,
} from "./components/FieldWrapper";
export {
	NowList,
	type NowListProps,
	type NowListColumn,
} from "./components/NowList";
export {
	useFormContext,
	type FormContextValue,
} from "./components/FormContext";

/* ─── glide hooks (auto-wired by table mode; exported for manual use) ─── */
export { useGlideForm, type UseGlideFormState } from "./hooks/useGlideForm";
export {
	useGlideList,
	type UseGlideListState,
	type ListSort,
} from "./hooks/useGlideList";
export {
	useGlideSubmit,
	type UseGlideSubmitResult,
	type SubmitStatus,
} from "./hooks/useGlideSubmit";
export {
	useReferenceLookup,
	type UseReferenceLookupOptions,
	type UseReferenceLookupResult,
} from "./hooks/useReferenceLookup";

/* ─── widget registry (escape hatch for custom widgets) ─── */
export {
	registerWidget,
	setFallbackWidget,
	dispatchWidget,
	clearWidgets,
} from "./registry";
export { registerDefaultWidgets } from "./widgets/index";
export type {
	InkWidget,
	InkFieldState,
	InkWidgetContext,
} from "./widget-types";

/* ─── shared core re-exports for convenience ─── */
export {
	setHttpClient,
	type SnHttpClient,
} from "@servicenow/now-schema-ui-core";
export type {
	WidgetContext,
	UIOptions,
	Tester,
	WidgetEntry,
} from "@servicenow/now-schema-ui-core";
export {
	matchType,
	matchFormat,
	matchUiWidget,
	matchKeyword,
	labelOf,
	hintOf,
	placeholderOf,
	isReadOnly,
	isDisabled,
	optionsOf,
	hasOptions,
} from "@servicenow/now-schema-ui-core";
export type {
	Option,
	FieldSpec,
	UISchema,
} from "@servicenow/now-schema-ui-core";
