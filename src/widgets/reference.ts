/**
 * Reference widget — matches any schema carrying the `x-snc-reference`
 * extension keyword. Renders a read-only display of the resolved display
 * value (e.g. user's full name) with a small "ref: table.field" hint.
 *
 * A typeahead-driven editable variant is out of scope here; this widget is
 * the minimum to show reference fields meaningfully in the form.
 *
 * Tester rank 50 — wins over the generic string widget (rank 1), the
 * format/UI-widget widgets (10/20), but not consumer-registered overrides
 * at higher ranks.
 */

import { hintOf, labelOf } from './field-wrapper'
import type { Tester, Widget } from './types'

export const referenceTester: Tester = (schema) =>
    schema && typeof schema === 'object' && 'x-snc-reference' in schema ? 50 : false

export const referenceWidget: Widget = (ctx) => {
    const wrapper = document.createElement('div')
    wrapper.className = 'now-schema-form__field now-schema-form__field--reference'
    wrapper.dataset.field = ctx.name

    const label = document.createElement('label')
    label.className = 'now-schema-form__label'
    label.textContent = labelOf(ctx)
    if (ctx.required) {
        const star = document.createElement('span')
        star.className = 'now-schema-form__required-marker'
        star.setAttribute('aria-hidden', 'true')
        star.textContent = ' *'
        label.appendChild(star)
    }
    wrapper.appendChild(label)

    const refMeta = (ctx.schema as any)['x-snc-reference'] ?? {}

    const display = document.createElement('div')
    display.className = 'now-schema-form__reference-value'

    const text = document.createElement('span')
    const shown = ctx.displayValue || (ctx.value as string | undefined) || ''
    text.textContent = shown || '—'
    display.appendChild(text)

    if (refMeta.table) {
        const target = document.createElement('small')
        target.className = 'now-schema-form__reference-target'
        target.textContent = `ref: ${refMeta.table}${refMeta.displayField ? '.' + refMeta.displayField : ''}`
        display.appendChild(target)
    }

    wrapper.appendChild(display)

    const hint = hintOf(ctx)
    if (hint) {
        const help = document.createElement('small')
        help.className = 'now-schema-form__hint'
        help.textContent = hint
        wrapper.append(help)
    }

    return wrapper
}
