/**
 * Library-agnostic schema helpers. Pure functions over WidgetContext / schema —
 * no DOM, no React.
 *
 * Adapters (react/, future vue/, etc.) all use these to read label / hint /
 * placeholder / readOnly / disabled / option-list info consistently.
 */

import type { JSONSchema7 } from 'json-schema'
import type { WidgetContext } from './context'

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

export type Option = { value: string; label: string }

/**
 * Resolve a select/radio option list from either `oneOf: [{const, title}]`
 * or `enum + enumNames`. Returns [] for non-enum schemas.
 */
export function optionsOf(schema: JSONSchema7): Option[] {
    if (Array.isArray(schema.oneOf)) {
        return schema.oneOf
            .filter((entry): entry is JSONSchema7 => typeof entry === 'object' && entry !== null)
            .map((entry) => ({
                value: String((entry as any).const ?? ''),
                label: String(entry.title ?? (entry as any).const ?? ''),
            }))
    }
    if (Array.isArray(schema.enum)) {
        const names = (schema as any).enumNames as string[] | undefined
        return schema.enum.map((value, i) => ({
            value: String(value),
            label: String(names?.[i] ?? value),
        }))
    }
    return []
}

export function hasOptions(schema: JSONSchema7): boolean {
    return (
        (Array.isArray(schema?.enum) && schema.enum.length > 0) ||
        (Array.isArray(schema?.oneOf) && schema.oneOf.length > 0)
    )
}
