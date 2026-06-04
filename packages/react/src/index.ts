/**
 * Public API of `@servicenow/now-schema-ui-react`.
 *
 * Side-effect on import: registers the default widget catalog and bundles
 * the stylesheet (emitted as `dist/index.css`, available at the
 * `@servicenow/now-schema-ui-react/style.css` subpath export).
 */

import { registerDefaultWidgets } from './widgets/index'
import '@radix-ui/themes/styles.css'
import './theme-overrides.css'
import './Form.css'

registerDefaultWidgets()

export { NowSchemaForm, type NowSchemaFormProps } from './components/NowSchemaForm'
export {
    NowSchemaField,
    type NowSchemaFieldProps,
    type NowSchemaFieldRenderContext,
} from './components/NowSchemaField'
export { FieldWrapper, type FieldWrapperProps } from './components/FieldWrapper'

/* ─── glide hooks (auto-wired by table mode; exported for manual use) ─── */
export { useGlideForm, type UseGlideFormState } from './hooks/useGlideForm'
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
