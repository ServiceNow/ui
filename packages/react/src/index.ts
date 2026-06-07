/**
 * Public API of `@servicenow/now-schema-ui-react`.
 *
 * Side-effect on import: injects the primitive styles, registers the default
 * widget catalog, and bundles the static stylesheet (emitted as
 * `dist/index.css`, available at the `@servicenow/now-schema-ui-react/style.css`
 * subpath export).
 *
 * Two stylesheet delivery paths, by necessity:
 *   - Static (this bundle → dist/index.css): only sass-safe CSS — tokens.css
 *     (`--ds-*` design tokens), daisy-fixes.css (unlayered DaisyUI corrections),
 *     and Form.css. These contain no `@layer`, so the ServiceNow SDK's CSS
 *     pipeline can inline them when a consumer imports the stylesheet.
 *   - Runtime injection (ensureProtoStyles): the `@layer proto` primitive
 *     component CSS. It can't go through the SDK's importable-CSS pipeline (see
 *     lib/inject-proto.ts), so it's injected as a <style> string on import.
 */

import './tokens.css'
import './daisy-fixes.css'
import './Form.css'
import { ensureProtoStyles } from './lib/inject-proto'
import { registerDefaultWidgets } from './widgets/index'

ensureProtoStyles()
registerDefaultWidgets()

/* ─── UI primitives (Button, Input, Select, Dialog, …) ─── */
export * from './components'

/* ─── DaisyUI bridge (opt-in; off by default) ─── */
export { cx, type ClassValue } from './lib/cx'
export { isDaisyEnabled, setDaisyEnabled, DAISY_MAP } from './lib/daisy'
export { ensureDaisyuiStyles } from './lib/inject-daisyui'
export { ensureProtoStyles } from './lib/inject-proto'

export { NowSchemaForm, type NowSchemaFormProps } from './components/NowSchemaForm'
export {
    NowSchemaField,
    type NowSchemaFieldProps,
    type NowSchemaFieldRenderContext,
} from './components/NowSchemaField'
export { FieldWrapper, type FieldWrapperProps } from './components/FieldWrapper'

/* ─── record list (Workspace-style; table mode fetches via core) ─── */
export {
    NowList,
    type NowListProps,
    type NowListColumn,
    type NowListSort,
} from './components/NowList'

/* ─── glide hooks (auto-wired by table mode; exported for manual use) ─── */
export { useGlideForm, type UseGlideFormState } from './hooks/useGlideForm'
export { useGlideList, type UseGlideListState } from './hooks/useGlideList'
export { useGlideSubmit, type UseGlideSubmitResult, type SubmitStatus } from './hooks/useGlideSubmit'

/* ─── widget registry (escape hatch for custom widgets) ─── */
export {
    registerWidget,
    setFallbackWidget,
    dispatchWidget,
    clearWidgets,
} from './registry'
export { registerDefaultWidgets } from './widgets/index'
export type { ReactWidget } from './widget-types'

/* ─── shared core re-exports for convenience ─── */
export type { WidgetContext, UIOptions, Tester, WidgetEntry } from '@servicenow/now-schema-ui-core'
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
} from '@servicenow/now-schema-ui-core'
export type { Option, FieldSpec, UISchema } from '@servicenow/now-schema-ui-core'
export type {
    ListRecord,
    ListFieldValue,
    LoadGlideListResult,
    LoadGlideListOptions,
} from '@servicenow/now-schema-ui-core'
