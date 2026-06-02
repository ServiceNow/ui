/**
 * Default string widget — renders `<input type="text">` with HTML5
 * constraint attributes pulled from the JSON Schema.
 *
 * Tester rank 1 — the most generic fallback for `type: "string"`. More
 * specific widgets (textarea, date, email, etc.) outrank this one.
 */

import type { JSONSchema7 } from 'json-schema'
import {
    applyConstraintAttributes,
    fieldWrapper,
} from './field-wrapper'
import type { Tester, Widget } from './types'

export const stringTester: Tester = (schema) =>
    schema?.type === 'string' ? 1 : false

export const stringWidget: Widget = (ctx) => {
    const input = document.createElement('input')
    input.type = 'text'
    input.name = ctx.name
    input.className = 'now-schema-form__input'
    input.value = (ctx.value as string | undefined) ?? ''

    const s = ctx.schema as JSONSchema7
    if (typeof s.maxLength === 'number') input.maxLength = s.maxLength
    if (typeof s.minLength === 'number') input.minLength = s.minLength
    if (typeof s.pattern === 'string') input.pattern = s.pattern
    applyConstraintAttributes(input, ctx)

    input.addEventListener('input', () => ctx.setValue(input.value))

    return fieldWrapper(ctx, { control: input })
}
