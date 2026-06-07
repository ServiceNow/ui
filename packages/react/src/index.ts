/**
 * Public API of `@servicenow/now-schema-ui-react`.
 *
 * Side-effect on import: injects the primitive styles, registers the default
 * widget catalog, and bundles the static stylesheet (emitted as
 * `dist/index.css`, available at the `@servicenow/now-schema-ui-react/style.css`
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

import './tokens.css'
import './daisy-fixes.css'
import './Form.css'
import { ensureBaseStyles } from './lib/inject-static'
import { ensureProtoStyles } from './lib/inject-proto'
import { registerDefaultWidgets } from './widgets/index'

ensureBaseStyles()
ensureProtoStyles()
registerDefaultWidgets()

/* ─── UI primitives (Button, Input, Select, Dialog, …) ─── */
export * from './components'

/* ─── DaisyUI bridge (opt-in; off by default) ─── */
export { cx, type ClassValue } from './lib/cx'
export { isDaisyEnabled, setDaisyEnabled, DAISY_MAP } from './lib/daisy'
export { ensureDaisyuiStyles } from './lib/inject-daisyui'
export { ensureProtoStyles } from './lib/inject-proto'
export { ensureBaseStyles } from './lib/inject-static'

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
export {
    useReferenceLookup,
    type UseReferenceLookupOptions,
    type UseReferenceLookupResult,
} from './hooks/useReferenceLookup'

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
    ListColumn,
    LoadGlideListResult,
    LoadGlideListOptions,
} from '@servicenow/now-schema-ui-core'
