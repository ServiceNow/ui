/**
 * <now-schema-form> — a vanilla custom element that mounts the JSONForms-backed
 * React form inside itself. Consumers never touch React.
 *
 * Usage and the child-element DSL (<now-schema-field>, <now-schema-section>)
 * are documented in the package's AGENTS.md. The element itself is fully
 * table-agnostic — it reads its config from attributes and DOM children.
 *
 * Events dispatched (bubble, no detail wrapping):
 *     now-schema-form:change  — fires on every JSONForms data change
 *     now-schema-form:saved   — fires after a successful PUT
 */

import { createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import Form from './Form'
import { parseChildren } from './dsl'
import './children-elements' // side-effect: registers <now-schema-field>, <now-schema-section>

const OBSERVED_ATTRS = ['table', 'sys-id', 'view', 'include-all'] as const
type ObservedAttr = (typeof OBSERVED_ATTRS)[number]

export class NowSchemaFormElement extends HTMLElement {
    static get observedAttributes(): readonly string[] {
        return OBSERVED_ATTRS
    }

    private root: Root | null = null
    private mountPoint: HTMLDivElement | null = null
    private childObserver: MutationObserver | null = null

    connectedCallback(): void {
        if (this.root) return
        this.mountPoint = document.createElement('div')
        this.appendChild(this.mountPoint)
        this.root = createRoot(this.mountPoint)

        // Re-render when DSL children change (added, removed, or attributes
        // edited). Ignore mutations inside the React mount-point — those are
        // ours and would otherwise cause an infinite loop.
        this.childObserver = new MutationObserver((mutations) => {
            const meaningful = mutations.some((m) => {
                if (m.target === this.mountPoint) return false
                if (this.mountPoint?.contains(m.target as Node)) return false
                return true
            })
            if (meaningful) this.scheduleRender()
        })
        this.childObserver.observe(this, { childList: true, subtree: true, attributes: true })

        this.scheduleRender()
    }

    disconnectedCallback(): void {
        this.childObserver?.disconnect()
        this.childObserver = null
        this.root?.unmount()
        this.root = null
        if (this.mountPoint?.parentNode) {
            this.mountPoint.parentNode.removeChild(this.mountPoint)
        }
        this.mountPoint = null
    }

    attributeChangedCallback(_name: ObservedAttr, oldValue: string | null, newValue: string | null): void {
        if (oldValue === newValue) return
        if (this.root) this.scheduleRender()
    }

    /**
     * Batch re-renders into a microtask so multiple attribute / child changes
     * in the same tick produce a single React render.
     */
    private pendingRender = false
    private scheduleRender(): void {
        if (this.pendingRender) return
        this.pendingRender = true
        queueMicrotask(() => {
            this.pendingRender = false
            this.render()
        })
    }

    private render(): void {
        if (!this.root) return

        const table = this.getAttribute('table') ?? ''
        const sysId = this.getAttribute('sys-id') ?? undefined
        const view = this.getAttribute('view') ?? undefined
        const config = parseChildren(this)

        if (!table) {
            this.root.render(
                createElement('div', { className: 'now-schema-form now-schema-form--empty' }, 'Missing "table" attribute.')
            )
            return
        }

        this.root.render(
            createElement(Form, {
                table,
                sysId,
                view,
                config,
                onChange: (data: Record<string, unknown>) => {
                    this.dispatchEvent(
                        new CustomEvent('now-schema-form:change', { detail: data, bubbles: true, composed: true })
                    )
                },
                onSaved: (result: unknown) => {
                    this.dispatchEvent(
                        new CustomEvent('now-schema-form:saved', { detail: result, bubbles: true, composed: true })
                    )
                },
            })
        )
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

// Auto-register on import so consumers can `import 'now-schema-ui'`
// and start using <now-schema-form> immediately.
defineNowSchemaForm()

/**
 * Note on JSX typing for React consumers:
 *
 * React 19 (@types/react@19) dropped the global JSX namespace, so a
 * `declare global { namespace JSX { ... } }` block here no longer reaches
 * React's JSX. Each React consumer adds a tiny d.ts that augments the
 * `react` module instead — see "Consumer setup checklist" in AGENTS.md.
 */
