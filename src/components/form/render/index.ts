/**
 * Form renderer.
 *
 * Walks a JSON Schema + UI Schema and builds the form's DOM into the given
 * host element. Uses the widget registry to dispatch one widget per
 * property; uses Group layouts when the UI Schema declares them.
 *
 * This is a one-shot render — it produces DOM, attaches event listeners to
 * each control, and returns. The browser owns the input state from then on;
 * widgets call `store.setField()` when values change.
 */

import type { JSONSchema7 } from 'json-schema'
import { dispatchWidget } from '../../../widgets/registry'
import type { UIOptions, WidgetContext } from '../../../widgets/types'
import type { FormStore } from '../store'

export type UISchemaElement =
    | { type: 'VerticalLayout'; elements: UISchemaElement[] }
    | { type: 'Group'; label?: string; elements: UISchemaElement[] }
    | { type: 'Control'; scope: string; options?: Record<string, unknown> }

export type UISchema = {
    /** A UISchemaElement tree, or a flat per-field map (legacy/simple form). */
    layout?: UISchemaElement
    /** Per-field UI options keyed by field name. */
    fields?: Record<string, UIOptions>
}

export type RenderContext = {
    schema: JSONSchema7
    ui?: UISchema
    store: FormStore
}

export function renderForm(host: HTMLElement, ctx: RenderContext): void {
    // Clear any previous render.
    while (host.firstChild) host.removeChild(host.firstChild)

    const root = document.createElement('div')
    root.className = 'now-schema-form'

    const layout = ctx.ui?.layout ?? defaultLayout(ctx.schema)
    appendLayout(root, layout, ctx)

    host.appendChild(root)
}

/* ─── Layout dispatch ──────────────────────────────────────────────── */

function appendLayout(host: HTMLElement, node: UISchemaElement, ctx: RenderContext): void {
    if (node.type === 'VerticalLayout') {
        for (const el of node.elements) appendLayout(host, el, ctx)
        return
    }
    if (node.type === 'Group') {
        const group = document.createElement('fieldset')
        group.className = 'now-schema-form__group'
        if (node.label) {
            const legend = document.createElement('legend')
            legend.className = 'now-schema-form__group-title'
            legend.textContent = node.label
            group.appendChild(legend)
        }
        for (const el of node.elements) appendLayout(group, el, ctx)
        host.appendChild(group)
        return
    }
    if (node.type === 'Control') {
        appendControl(host, node, ctx)
        return
    }
}

function appendControl(host: HTMLElement, node: { scope: string; options?: Record<string, unknown> }, ctx: RenderContext): void {
    const name = nameFromScope(node.scope)
    if (!name) {
        console.warn(`[now-schema-ui] Control with invalid scope: ${node.scope}`)
        return
    }

    const propSchema = (ctx.schema.properties as Record<string, JSONSchema7> | undefined)?.[name]
    if (!propSchema) {
        console.warn(`[now-schema-ui] No schema property for "${name}" (scope: ${node.scope})`)
        return
    }

    const ui: UIOptions = {
        ...(ctx.ui?.fields?.[name] ?? {}),
        ...(node.options ?? {}),
    }

    const required = Array.isArray(ctx.schema.required) && ctx.schema.required.includes(name)

    const widgetCtx: WidgetContext = {
        name,
        schema: propSchema,
        ui,
        value: ctx.store.getField(name),
        setValue: (v) => ctx.store.setField(name, v),
        displayValue: ctx.store.getDisplayValue(name),
        required,
    }

    const widget = dispatchWidget(propSchema, ui)
    const el = widget(widgetCtx)
    host.appendChild(el)
}

/** Scope "#/properties/state" → "state". */
function nameFromScope(scope: string): string | null {
    const match = /^#\/properties\/([^/]+)$/.exec(scope)
    return match ? match[1] : null
}

/* ─── Default layout (when no UI Schema layout provided) ───────────── */

function defaultLayout(schema: JSONSchema7): UISchemaElement {
    const properties = (schema.properties as Record<string, unknown>) ?? {}
    return {
        type: 'VerticalLayout',
        elements: Object.keys(properties).map((name) => ({
            type: 'Control',
            scope: `#/properties/${name}`,
        })),
    }
}
