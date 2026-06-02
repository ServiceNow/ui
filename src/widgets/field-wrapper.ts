/**
 * Helpers shared across widgets. Most widgets render the same outer shape:
 *
 *   <div class="now-schema-form__field" data-field="...">
 *     <label class="now-schema-form__label">...</label>
 *     [the input]
 *     <small class="now-schema-form__hint">...</small>   (if present)
 *   </div>
 *
 * Centralizing the wrapper means every field gets:
 *   - a data-field attribute consumers can target with CSS
 *   - consistent label + hint placement
 *   - the BEM class taxonomy documented in AGENTS.md
 */

import type { WidgetContext } from './types'

export type FieldWrapperOptions = {
    /** The element that actually accepts the value (input/select/textarea). */
    control: HTMLElement
    /** Optional extra class on the wrapper. */
    modifier?: string
}

export function fieldWrapper(ctx: WidgetContext, opts: FieldWrapperOptions): HTMLElement {
    const wrapper = document.createElement('div')
    wrapper.className = 'now-schema-form__field'
    if (opts.modifier) wrapper.classList.add(`now-schema-form__field--${opts.modifier}`)
    wrapper.dataset.field = ctx.name

    const label = document.createElement('label')
    label.className = 'now-schema-form__label'
    label.textContent = labelOf(ctx)
    if (ctx.required) {
        label.classList.add('now-schema-form__label--required')
        const star = document.createElement('span')
        star.className = 'now-schema-form__required-marker'
        star.setAttribute('aria-hidden', 'true')
        star.textContent = ' *'
        label.appendChild(star)
    }

    wrapper.append(label, opts.control)

    const hint = hintOf(ctx)
    if (hint) {
        const help = document.createElement('small')
        help.className = 'now-schema-form__hint'
        help.textContent = hint
        wrapper.append(help)
    }

    return wrapper
}

export function labelOf(ctx: WidgetContext): string {
    return (
        (ctx.ui?.['ui:title'] as string | undefined) ??
        ctx.schema.title ??
        ctx.name
    )
}

export function hintOf(ctx: WidgetContext): string | undefined {
    return (
        (ctx.ui?.['ui:description'] as string | undefined) ??
        (ctx.schema.description as string | undefined)
    )
}

export function placeholderOf(ctx: WidgetContext): string | undefined {
    return ctx.ui?.['ui:placeholder'] as string | undefined
}

export function isReadOnly(ctx: WidgetContext): boolean {
    return !!ctx.ui?.['ui:readonly'] || !!(ctx.schema as any).readOnly
}

export function isDisabled(ctx: WidgetContext): boolean {
    return !!ctx.ui?.['ui:disabled']
}

/** Apply HTML5 validation attributes shared by most input-style widgets. */
export function applyConstraintAttributes(input: HTMLInputElement, ctx: WidgetContext): void {
    if (ctx.required) input.required = true
    if (isReadOnly(ctx)) input.readOnly = true
    if (isDisabled(ctx)) input.disabled = true
    const placeholder = placeholderOf(ctx)
    if (placeholder !== undefined) input.placeholder = placeholder
}
