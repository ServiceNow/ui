/**
 * Standard wrapper around one field. Every widget renders inside this
 * unless it has a reason not to:
 *
 *   <div class="now-schema-form__field" data-field="name">
 *     <label class="now-schema-form__label">…</label>
 *     {control}
 *     {hint && <small class="now-schema-form__hint">…</small>}
 *   </div>
 */

import type { ReactNode } from 'react'
import type { WidgetContext } from '@servicenow/now-schema-ui-core'
import { hintOf, labelOf } from '@servicenow/now-schema-ui-core'

export type FieldWrapperProps = {
    ctx: WidgetContext
    /** Optional modifier appended as `now-schema-form__field--{modifier}`. */
    modifier?: string
    /** Some widgets (boolean, radio) own their own labels — pass `false` to skip. */
    showLabel?: boolean
    /** Custom <label> element (e.g. radio uses <legend>). */
    labelTag?: 'label' | 'legend'
    children: ReactNode
}

export function FieldWrapper({ ctx, modifier, showLabel = true, labelTag = 'label', children }: FieldWrapperProps) {
    const wrapperClass = `now-schema-form__field${modifier ? ` now-schema-form__field--${modifier}` : ''}`
    const labelClass = `now-schema-form__label${ctx.required ? ' now-schema-form__label--required' : ''}`
    const label = labelOf(ctx)
    const hint = hintOf(ctx)
    const LabelTag = labelTag

    return (
        <div className={wrapperClass} data-field={ctx.name}>
            {showLabel && (
                <LabelTag className={labelClass}>
                    {label}
                    {ctx.required && (
                        <span className="now-schema-form__required-marker" aria-hidden="true">
                            {' *'}
                        </span>
                    )}
                </LabelTag>
            )}
            {children}
            {hint && <small className="now-schema-form__hint">{hint}</small>}
        </div>
    )
}
