/**
 * URL widget — `<input type="url">` for `format: "uri"` or `"url"`. The
 * browser runs URL validation natively. Tester rank 10.
 */

import type { JSONSchema7 } from 'json-schema'
import {
    applyConstraintAttributes,
    fieldWrapper,
} from './field-wrapper'
import type { Tester, Widget } from './types'

export const urlTester: Tester = (schema) =>
    schema?.type === 'string' && (schema?.format === 'uri' || schema?.format === 'url')
        ? 10
        : false

export const urlWidget: Widget = (ctx) => {
    const input = document.createElement('input')
    input.type = 'url'
    input.name = ctx.name
    input.className = 'now-schema-form__input'
    input.value = (ctx.value as string | undefined) ?? ''

    const s = ctx.schema as JSONSchema7
    if (typeof s.maxLength === 'number') input.maxLength = s.maxLength

    applyConstraintAttributes(input, ctx)
    input.addEventListener('input', () => ctx.setValue(input.value))
    return fieldWrapper(ctx, { control: input })
}
