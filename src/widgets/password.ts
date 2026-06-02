/**
 * Password widget — opt-in via `'ui:widget': 'password'`. JSON Schema has
 * no standard "password" format, so the UI Schema decides. Tester rank 20
 * (explicit UI choice beats format-specific widgets).
 */

import {
    applyConstraintAttributes,
    fieldWrapper,
} from './field-wrapper'
import type { Tester, Widget } from './types'

export const passwordTester: Tester = (schema, ui) =>
    schema?.type === 'string' && ui?.['ui:widget'] === 'password' ? 20 : false

export const passwordWidget: Widget = (ctx) => {
    const input = document.createElement('input')
    input.type = 'password'
    input.name = ctx.name
    input.className = 'now-schema-form__input'
    input.value = (ctx.value as string | undefined) ?? ''
    input.autocomplete = 'new-password'

    applyConstraintAttributes(input, ctx)
    input.addEventListener('input', () => ctx.setValue(input.value))
    return fieldWrapper(ctx, { control: input })
}
