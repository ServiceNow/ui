/**
 * Number widget — `<input type="number">` for `type: "integer"` or
 * `type: "number"`. Respects `minimum`, `maximum`, `multipleOf`.
 *
 * Tester rank 5. Skips schemas that also carry enum/oneOf (those are
 * picked up by the select widget instead).
 */

import type { JSONSchema7 } from 'json-schema'
import { hasOptions } from './_options'
import {
    applyConstraintAttributes,
    fieldWrapper,
} from './field-wrapper'
import type { Tester, Widget } from './types'

export const numberTester: Tester = (schema) => {
    if (!schema) return false
    if (schema.type !== 'integer' && schema.type !== 'number') return false
    if (hasOptions(schema)) return false
    return 5
}

export const numberWidget: Widget = (ctx) => {
    const input = document.createElement('input')
    input.type = 'number'
    input.name = ctx.name
    input.className = 'now-schema-form__input'

    const s = ctx.schema as JSONSchema7
    input.step = s.type === 'integer' ? '1' : 'any'
    if (typeof s.minimum === 'number') input.min = String(s.minimum)
    if (typeof s.maximum === 'number') input.max = String(s.maximum)
    if (typeof s.multipleOf === 'number') input.step = String(s.multipleOf)

    const v = ctx.value
    input.value = v == null || v === '' ? '' : String(v)
    applyConstraintAttributes(input, ctx)

    input.addEventListener('input', () => {
        const raw = input.value
        if (raw === '') {
            ctx.setValue(undefined)
            return
        }
        const n = s.type === 'integer' ? Number.parseInt(raw, 10) : Number.parseFloat(raw)
        ctx.setValue(Number.isFinite(n) ? n : undefined)
    })

    return fieldWrapper(ctx, { control: input })
}
