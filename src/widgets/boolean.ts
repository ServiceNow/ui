/**
 * Default boolean widget — renders `<input type="checkbox">`.
 *
 * Label sits to the right of the checkbox (typical pattern), so this widget
 * doesn't use the shared fieldWrapper — it builds its own DOM shape.
 *
 * Tester rank 5 — claims any `type: "boolean"` schema.
 */

import {
    hintOf,
    isDisabled,
    isReadOnly,
    labelOf,
} from './field-wrapper'
import type { Tester, Widget } from './types'

export const booleanTester: Tester = (schema) =>
    schema?.type === 'boolean' ? 5 : false

export const booleanWidget: Widget = (ctx) => {
    const wrapper = document.createElement('div')
    wrapper.className = 'now-schema-form__field now-schema-form__field--boolean'
    wrapper.dataset.field = ctx.name

    const id = `now-schema-form__cb-${ctx.name}-${Math.random().toString(36).slice(2, 8)}`

    const input = document.createElement('input')
    input.type = 'checkbox'
    input.name = ctx.name
    input.id = id
    input.className = 'now-schema-form__checkbox'
    input.checked = ctx.value === true || ctx.value === 'true'
    if (ctx.required) input.required = true
    if (isReadOnly(ctx)) input.disabled = true // readonly isn't valid on checkbox; use disabled
    if (isDisabled(ctx)) input.disabled = true

    input.addEventListener('change', () => ctx.setValue(input.checked))

    const label = document.createElement('label')
    label.htmlFor = id
    label.className = 'now-schema-form__label now-schema-form__label--inline'
    label.textContent = labelOf(ctx)

    wrapper.append(input, label)

    const hint = hintOf(ctx)
    if (hint) {
        const help = document.createElement('small')
        help.className = 'now-schema-form__hint'
        help.textContent = hint
        wrapper.append(help)
    }

    return wrapper
}
