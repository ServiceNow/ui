/**
 * Datetime widget — `<input type="datetime-local">` for `format: "date-time"`.
 *
 * The native control expects "YYYY-MM-DDTHH:MM" (optionally with ":SS").
 * If the value comes in as "YYYY-MM-DD HH:MM:SS" (Glide's wire format), we
 * normalize on read. Glide-specific date coercion belongs in the loader's
 * coerce step, but this widget is defensive in case raw values slip through.
 */

import {
    applyConstraintAttributes,
    fieldWrapper,
} from './field-wrapper'
import type { Tester, Widget } from './types'

export const datetimeTester: Tester = (schema) =>
    schema?.type === 'string' && schema?.format === 'date-time' ? 10 : false

export const datetimeWidget: Widget = (ctx) => {
    const input = document.createElement('input')
    input.type = 'datetime-local'
    input.name = ctx.name
    input.className = 'now-schema-form__input'

    const raw = (ctx.value as string | undefined) ?? ''
    input.value = raw.replace(' ', 'T')

    applyConstraintAttributes(input, ctx)
    input.addEventListener('input', () => ctx.setValue(input.value || undefined))
    return fieldWrapper(ctx, { control: input })
}
