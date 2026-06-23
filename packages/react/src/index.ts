/**
 * Public API of `@servicenow/react-components`.
 *
 * Side-effect on import: injects the primitive styles, registers the default
 * widget catalog, and bundles the static stylesheet (emitted as
 * `dist/index.css`, available at the `@servicenow/react-components/style.css`
 * subpath export).
 *
 * Styles are injected as <style> strings on import (ensureBaseStyles +
 * ensureProtoStyles) rather than imported as .css. The ServiceNow SDK can't
 * consume a published package's out-of-client-dir stylesheet — it bails and
 * emits a relative-path asset that Rollup rejects (see lib/inject-proto.ts) —
 * so injection is the only delivery path that works in now-sdk apps.
 *
 *   - ensureBaseStyles: the static "base" CSS — tokens.css (`--ds-*` design
 *     tokens), daisy-fixes.css, Form.css.
 *   - ensureProtoStyles: the `@layer proto` primitive component CSS.
 *
 * The same base CSS is still bundled into dist/index.css (the `style.css`
 * export) for bundler-based consumers (Vite/webpack) who prefer an import; the
 * `import './*.css'` lines below feed that artifact. Importing it is optional —
 * injection already covers it — and must be avoided in now-sdk apps.
 */

import "./tokens.css";
import "./daisy-fixes.css";
import "./Form.css";
import { ensureProtoStyles } from "./lib/inject-proto";
import { ensureBaseStyles } from "./lib/inject-static";
import { registerDefaultWidgets } from "./widgets/index";

ensureBaseStyles();
ensureProtoStyles();
registerDefaultWidgets();

/* ─── shared core re-exports for convenience ─── */
export type {
	FieldSpec,
	ListColumn,
	ListFieldValue,
	ListRecord,
	LoadGlideListOptions,
	LoadGlideListResult,
	Option,
	Tester,
	UIOptions,
	UISchema,
	WidgetContext,
	WidgetEntry,
} from "@servicenow/core-components";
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
} from "@servicenow/core-components";
/* ─── UI primitives (Button, Input, Select, Dialog, …) ─── */
export * from "./components";
export {
	FieldWrapper,
	type FieldWrapperProps,
} from "./components/FieldWrapper";
/* ─── record list (Workspace-style; table mode fetches via core) ─── */
export {
	NowList,
	type NowListColumn,
	type NowListProps,
	type NowListSort,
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
export {
	ReadOnlyValue,
	type ReadOnlyValueProps,
} from "./components/ReadOnlyValue";
/* ─── glide hooks (auto-wired by table mode; exported for manual use) ─── */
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
/* ─── DaisyUI bridge (opt-in; off by default) ─── */
export { type ClassValue, cx } from "./lib/cx";
export { DAISY_MAP, isDaisyEnabled, setDaisyEnabled } from "./lib/daisy";
export { ensureDaisyuiStyles } from "./lib/inject-daisyui";
export { ensureProtoStyles } from "./lib/inject-proto";
export { ensureBaseStyles } from "./lib/inject-static";
/* ─── widget registry (escape hatch for custom widgets) ─── */
export {
	clearWidgets,
	dispatchWidget,
	registerWidget,
	setFallbackWidget,
} from "./registry";
export type { ReactWidget } from "./widget-types";
export { registerDefaultWidgets } from "./widgets/index";
