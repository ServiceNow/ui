/**
 * Widget contract.
 *
 * A widget is a pure function: it takes a context (schema, current value,
 * a setter, optional UI hints) and returns an HTMLElement that owns the
 * rendering of one field. The element manages its own DOM state — typing
 * into an <input> doesn't trigger a re-render; it just calls ctx.setValue().
 *
 * This is the integration seam:
 *   - default widgets are native HTML inputs (Phase 1–2)
 *   - custom widgets register against custom JSON Schema keywords
 *     (e.g. x-snc-reference) for Glide-specific rendering (Phase 4)
 *   - swapping in a Web Component library (Shoelace, Web Awesome) later is
 *     a per-widget change — same contract, different DOM
 */

import type { JSONSchema7 } from 'json-schema'

/** Subset of a UI Schema element that applies to a single Control. */
export type UIOptions = {
    'ui:widget'?: string
    'ui:title'?: string
    'ui:description'?: string
    'ui:placeholder'?: string
    'ui:readonly'?: boolean
    'ui:disabled'?: boolean
    'ui:help'?: string
    'ui:options'?: Record<string, unknown>
    [key: string]: unknown
}

export type WidgetContext = {
    /** Field name (the JSON Schema property key). */
    name: string
    /** The JSON Schema for this single property. */
    schema: JSONSchema7
    /** Optional UI Schema entry for this property. */
    ui?: UIOptions
    /** Current value of this field (may be undefined). */
    value: unknown
    /** Called by the widget when the user changes the value. */
    setValue: (value: unknown) => void
    /**
     * For reference fields and other cases where the server returned a
     * separate "display" string distinct from the raw value.
     */
    displayValue?: string
    /** True if this field is required at the schema level. */
    required?: boolean
}

export type Widget = (ctx: WidgetContext) => HTMLElement

/**
 * Tester: returns a positive number (the "rank") if this widget can render
 * the given schema, or a falsy value if it can't. Higher rank wins.
 *
 *   - rank 1   — generic default (e.g. any string)
 *   - rank 5   — type-specific default (boolean, integer, etc.)
 *   - rank 10  — format-specific default (date, email)
 *   - rank 20  — `'ui:widget'` explicit override (radio, textarea)
 *   - rank 50  — custom-keyword markers (x-snc-reference)
 *   - rank 100 — consumer-registered overrides (escape hatch)
 */
export type Tester = (schema: JSONSchema7, ui?: UIOptions) => number | false

export type WidgetEntry = {
    tester: Tester
    widget: Widget
}
