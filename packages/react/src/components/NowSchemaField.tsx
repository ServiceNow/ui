/**
 * Marker component. Renders nothing on its own — `<NowSchemaForm>` collects
 * these from `children`, builds an override map keyed by `name`, then
 * dispatches the appropriate widget.
 *
 * In selective mode → these define which fields render and in what order.
 * In default mode  → these layer overrides on top of the schema's fields.
 *
 * Precedence (highest wins) for a single field:
 *   1. `render` prop (if set, everything else except `name` is ignored)
 *   2. Markup attrs (widget, label, description, placeholder, readOnly, …)
 *   3. UI Schema `ui.fields[name]`
 *   4. JSON Schema defaults
 */

import type { ReactNode } from 'react'
import type { UIOptions, WidgetContext } from '@servicenow/now-schema-ui-core'

export type NowSchemaFieldRenderContext = WidgetContext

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
    /** Hint for textarea row count. */
    rows?: number
    /**
     * Escape hatch for less-common UI Schema keys (`'ui:options'` etc.).
     * Merged into the resolved UI options ABOVE the schema-derived defaults
     * but BELOW the typed props above.
     */
    uiOptions?: UIOptions
    /**
     * Custom render. When provided, everything except `name` is ignored and
     * the function fully owns the field's UI.
     */
    render?: (ctx: NowSchemaFieldRenderContext) => ReactNode
}

/** This component never renders directly — its props are read by NowSchemaForm. */
export function NowSchemaField(_props: NowSchemaFieldProps): ReactNode {
    return null
}
