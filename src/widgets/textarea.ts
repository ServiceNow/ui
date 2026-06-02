/**
 * Textarea widget — opt-in via `'ui:widget': 'textarea'`. Used for long
 * strings (journal entries, html blobs, scripts). Tester rank 20.
 *
 * `'ui:options': { rows: 6 }` controls visible row count.
 */

import type { JSONSchema7 } from 'json-schema'
import { fieldWrapper, hintOf, isDisabled, isReadOnly, placeholderOf } from './field-wrapper'
import type { Tester, Widget } from './types'

export const textareaTester: Tester = (schema, ui) =>
    schema?.type === 'string' && ui?.['ui:widget'] === 'textarea' ? 20 : false

export const textareaWidget: Widget = (ctx) => {
    const ta = document.createElement('textarea')
    ta.name = ctx.name
    ta.className = 'now-schema-form__textarea'
    ta.value = (ctx.value as string | undefined) ?? ''

    const s = ctx.schema as JSONSchema7
    if (typeof s.maxLength === 'number') ta.maxLength = s.maxLength
    if (typeof s.minLength === 'number') ta.minLength = s.minLength

    const opts = ctx.ui?.['ui:options'] as Record<string, unknown> | undefined
    if (opts && typeof opts.rows === 'number') ta.rows = opts.rows
    else ta.rows = 4

    if (ctx.required) ta.required = true
    if (isReadOnly(ctx)) ta.readOnly = true
    if (isDisabled(ctx)) ta.disabled = true
    const placeholder = placeholderOf(ctx)
    if (placeholder !== undefined) ta.placeholder = placeholder
    // Suppress the unused-import warning when --noUnusedLocals is set.
    void hintOf

    ta.addEventListener('input', () => ctx.setValue(ta.value))
    return fieldWrapper(ctx, { control: ta })
}
