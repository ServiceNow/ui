/**
 * Radio-group widget — opt-in via `'ui:widget': 'radio'` on fields that
 * carry an enum / oneOf. Renders as `<fieldset><legend>` (the semantically
 * correct grouping for a set of radios sharing one label).
 *
 * Tester rank 20 (explicit UI choice beats the default select at rank 5).
 */

import {
    hintOf,
    isDisabled,
    isReadOnly,
    labelOf,
} from './field-wrapper'
import { hasOptions, optionsOf } from './_options'
import type { Tester, Widget } from './types'

export const radioTester: Tester = (schema, ui) => {
    if (!hasOptions(schema)) return false
    return ui?.['ui:widget'] === 'radio' ? 20 : false
}

export const radioWidget: Widget = (ctx) => {
    const wrapper = document.createElement('fieldset')
    wrapper.className = 'now-schema-form__field now-schema-form__field--radio'
    wrapper.dataset.field = ctx.name

    const legend = document.createElement('legend')
    legend.className = 'now-schema-form__label'
    legend.textContent = labelOf(ctx)
    if (ctx.required) {
        const star = document.createElement('span')
        star.className = 'now-schema-form__required-marker'
        star.setAttribute('aria-hidden', 'true')
        star.textContent = ' *'
        legend.appendChild(star)
    }
    wrapper.appendChild(legend)

    const group = document.createElement('div')
    group.className = 'now-schema-form__radio-group'
    group.setAttribute('role', 'radiogroup')

    const currentValue = ctx.value == null ? '' : String(ctx.value)

    for (const opt of optionsOf(ctx.schema)) {
        const optLabel = document.createElement('label')
        optLabel.className = 'now-schema-form__radio-option'

        const radio = document.createElement('input')
        radio.type = 'radio'
        radio.name = ctx.name
        radio.value = opt.value
        radio.className = 'now-schema-form__radio'
        if (opt.value === currentValue) radio.checked = true
        if (ctx.required) radio.required = true
        if (isReadOnly(ctx) || isDisabled(ctx)) radio.disabled = true

        radio.addEventListener('change', () => {
            if (radio.checked) ctx.setValue(opt.value)
        })

        const text = document.createElement('span')
        text.textContent = opt.label

        optLabel.append(radio, text)
        group.appendChild(optLabel)
    }

    wrapper.appendChild(group)

    const hint = hintOf(ctx)
    if (hint) {
        const help = document.createElement('small')
        help.className = 'now-schema-form__hint'
        help.textContent = hint
        wrapper.append(help)
    }

    return wrapper
}
