/**
 * Fallback widget — used when no other widget matches. Renders a read-only
 * display of the current value (or "—" if empty). Useful for surfacing
 * unknown schema shapes without crashing.
 */

import { fieldWrapper } from './field-wrapper'
import type { Widget } from './types'

export const fallbackWidget: Widget = (ctx) => {
    const display = document.createElement('div')
    display.className = 'now-schema-form__fallback'
    const v = ctx.displayValue ?? ctx.value
    display.textContent = v == null || v === '' ? '—' : String(v)
    return fieldWrapper(ctx, { control: display, modifier: 'fallback' })
}
