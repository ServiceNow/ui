/**
 * Marker component. Renders nothing on its own — `<NowSchemaForm>` collects
 * these from `children`, builds an override map keyed by `name`, then
 * dispatches the appropriate widget. Identical contract to the React
 * adapter's <NowSchemaField>.
 *
 * Precedence (highest wins) for a single field:
 *   1. `render` prop (if set, everything else except `name` is ignored)
 *   2. Markup attrs (widget, label, description, placeholder, readOnly, …)
 *   3. UI Schema `ui.fields[name]`
 *   4. JSON Schema defaults
 */

import type { ReactNode } from 'react'
import type { UIOptions, WidgetContext } from '@servicenow/now-schema-ui-core'

export type NowSchemaFieldRenderContext = WidgetContext & {
    /** True while this field holds keyboard focus. */
    focused: boolean
}

export type NowSchemaFieldProps = {
    /** JSON Schema property name. */
    name: string
    /** Force a specific widget (`'textarea'`, `'radio'`, `'password'`, custom names). */
    widget?: string
    /** Override the field label. */
    label?: string
    /** Help text shown below the field. */
    description?: string
    /** Placeholder text for the input. */
    placeholder?: string
    /** Mark this field as read-only. */
    readOnly?: boolean
    /** Disable the field. */
    disabled?: boolean
    /** Hint for textarea row count (carried through `ui:options`). */
    rows?: number
    /** Escape hatch for less-common UI Schema keys. */
    uiOptions?: UIOptions
    /** Custom render. When set, everything except `name` is ignored. */
    render?: (ctx: NowSchemaFieldRenderContext) => ReactNode
}

/** Never renders directly — its props are read by NowSchemaForm. */
export function NowSchemaField(_props: NowSchemaFieldProps): ReactNode {
    return null
}
