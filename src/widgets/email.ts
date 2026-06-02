/**
 * Email widget — `<input type="email">` for `format: "email"`. The browser
 * runs email validation natively. Tester rank 10.
 */

import type { JSONSchema7 } from 'json-schema'
import {
    applyConstraintAttributes,
    fieldWrapper,
} from './field-wrapper'
import type { Tester, Widget } from './types'

export const emailTester: Tester = (schema) =>
    schema?.type === 'string' && schema?.format === 'email' ? 10 : false

export const emailWidget: Widget = (ctx) => {
    const input = document.createElement('input')
    input.type = 'email'
    input.name = ctx.name
    input.className = 'now-schema-form__input'
    input.value = (ctx.value as string | undefined) ?? ''

    const s = ctx.schema as JSONSchema7
    if (typeof s.maxLength === 'number') input.maxLength = s.maxLength
    if (typeof s.pattern === 'string') input.pattern = s.pattern

    applyConstraintAttributes(input, ctx)
    input.addEventListener('input', () => ctx.setValue(input.value))
    return fieldWrapper(ctx, { control: input })
}
