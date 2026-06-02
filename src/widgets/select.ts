/**
 * Default select widget — renders `<select>` for fields with an enum-style
 * constraint. Supports two JSON Schema shapes:
 *
 *   1. enum + enumNames (legacy):
 *        { enum: ['1','2'], enumNames: ['New', 'Open'] }
 *
 *   2. oneOf with const + title (preferred):
 *        { oneOf: [{ const: '1', title: 'New' }, ...] }
 *
 * Tester rank 5 — claims anything with enum or oneOf. A consumer who wants
 * radio buttons instead can set `'ui:widget': 'radio'` on the UI Schema and
 * register a radio widget at rank 20 (covered in Phase 2).
 */

import {
    applyConstraintAttributes,
    fieldWrapper,
} from './field-wrapper'
import { hasOptions, optionsOf } from './_options'
import type { Tester, Widget } from './types'

export const selectTester: Tester = (schema) =>
    hasOptions(schema) ? 5 : false

export const selectWidget: Widget = (ctx) => {
    const select = document.createElement('select')
    select.name = ctx.name
    select.className = 'now-schema-form__select'

    // Apply HTML5 attrs (we use a casted input here so the helper applies;
    // required/disabled also apply to <select>).
    applyConstraintAttributes(select as unknown as HTMLInputElement, ctx)

    const options = optionsOf(ctx.schema)
    const currentValue = ctx.value == null ? '' : String(ctx.value)
    let matched = false
    for (const opt of options) {
        const node = document.createElement('option')
        node.value = opt.value
        node.textContent = opt.label
        if (opt.value === currentValue) {
            node.selected = true
            matched = true
        }
        select.append(node)
    }
    // If the record's value doesn't match any option (e.g. legacy data),
    // surface it as a leading option so we don't silently drop it.
    if (!matched && currentValue) {
        const orphan = document.createElement('option')
        orphan.value = currentValue
        orphan.textContent = `${currentValue} (unmapped)`
        orphan.selected = true
        select.prepend(orphan)
    }

    select.addEventListener('change', () => ctx.setValue(select.value))

    return fieldWrapper(ctx, { control: select })
}
