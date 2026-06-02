/**
 * <now-schema-form> — vanilla custom element.
 *
 * Pure rendering. Knows nothing about Glide.
 *
 *   - Inputs (as JS properties, since they're objects):
 *       .schema         JSON Schema (object with `properties`)
 *       .ui             UI Schema { fields?: Record<string, UIOptions> }
 *       .data           current form values
 *       .displayValues  resolved display strings for references
 *
 *   - Events (bubble + composed):
 *       'now-schema-form:change' — fires on every user-driven field change.
 *                                   detail = { name, value, data }
 *
 *   - The element does NOT fetch data. Use `loadGlideSchema` / `loadGlideRecord`
 *     from 'now-schema-ui/glide' to obtain {schema, ui, data, displayValues}
 *     and hand them in as properties.
 */

import type { JSONSchema7 } from 'json-schema'
import type { UISchema } from './render'
import { renderForm } from './render'
import { FormStore } from './store'

export class NowSchemaFormElement extends HTMLElement {
    private store = new FormStore()
    private _schema: JSONSchema7 | null = null
    private _ui: UISchema | null = null
    private pendingRender = false
    private unsubscribe: (() => void) | null = null

    /* ─── properties (objects, set via JS / framework property binding) ─── */

    get schema(): JSONSchema7 | null {
        return this._schema
    }
    set schema(v: JSONSchema7 | null) {
        this._schema = v
        this.scheduleRender()
    }

    get ui(): UISchema | null {
        return this._ui
    }
    set ui(v: UISchema | null) {
        this._ui = v
        this.scheduleRender()
    }

    get data(): Record<string, unknown> {
        return this.store.data
    }
    set data(v: Record<string, unknown> | null) {
        this.store.setData(v ?? {})
        this.scheduleRender()
    }

    get displayValues(): Record<string, string> {
        return this.store.displayValues
    }
    set displayValues(v: Record<string, string> | null) {
        this.store.setDisplayValues(v ?? {})
        this.scheduleRender()
    }

    /* ─── lifecycle ─── */

    connectedCallback(): void {
        this.unsubscribe = this.store.subscribe((data, lastChange) => {
            this.dispatchEvent(
                new CustomEvent('now-schema-form:change', {
                    detail: { data, ...(lastChange ?? {}) },
                    bubbles: true,
                    composed: true,
                })
            )
        })
        this.scheduleRender()
    }

    disconnectedCallback(): void {
        this.unsubscribe?.()
        this.unsubscribe = null
    }

    /* ─── render scheduling ─── */

    private scheduleRender(): void {
        if (this.pendingRender || !this.isConnected) return
        this.pendingRender = true
        queueMicrotask(() => {
            this.pendingRender = false
            this.render()
        })
    }

    private render(): void {
        if (!this._schema) {
            // Nothing to render yet — clear out any previous render.
            this.replaceChildren()
            return
        }
        renderForm(this, {
            schema: this._schema,
            ui: this._ui ?? undefined,
            store: this.store,
        })
    }
}

/**
 * Register the custom element. Safe to call multiple times.
 * `tagName` is configurable for testing / namespacing.
 */
export function defineNowSchemaForm(tagName = 'now-schema-form'): void {
    if (typeof customElements === 'undefined') return
    if (!customElements.get(tagName)) {
        customElements.define(tagName, NowSchemaFormElement)
    }
}

// Auto-register on import so consumers can just `import 'now-schema-ui'`.
defineNowSchemaForm()
