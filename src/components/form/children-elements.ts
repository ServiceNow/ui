/**
 * Inert custom elements for the <now-schema-form> child DSL.
 *
 * They don't render anything themselves — the parent <now-schema-form> reads their
 * tag name and attributes (see dsl.ts) and translates them into JSONForms config.
 *
 * Registering them here avoids the browser logging "unknown element" hints and
 * lets us add element-level behavior later (e.g., a `value` accessor) without
 * breaking consumers.
 */

export class NowSchemaFieldElement extends HTMLElement {}
export class NowSchemaSectionElement extends HTMLElement {}

export function defineDslElements(): void {
    if (typeof customElements === 'undefined') return
    if (!customElements.get('now-schema-field')) {
        customElements.define('now-schema-field', NowSchemaFieldElement)
    }
    if (!customElements.get('now-schema-section')) {
        customElements.define('now-schema-section', NowSchemaSectionElement)
    }
}

defineDslElements()
