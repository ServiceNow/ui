/**
 * Date widget — `<input type="date">` for `format: "date"`.
 * Tester rank 10 (format-specific beats generic string).
 */

import {
    applyConstraintAttributes,
    fieldWrapper,
} from './field-wrapper'
import type { Tester, Widget } from './types'

export const dateTester: Tester = (schema) =>
    schema?.type === 'string' && schema?.format === 'date' ? 10 : false

export const dateWidget: Widget = (ctx) => {
    const input = document.createElement('input')
    input.type = 'date'
    input.name = ctx.name
    input.className = 'now-schema-form__input'
    input.value = (ctx.value as string | undefined) ?? ''
    applyConstraintAttributes(input, ctx)
    input.addEventListener('input', () => ctx.setValue(input.value || undefined))
    return fieldWrapper(ctx, { control: input })
}
