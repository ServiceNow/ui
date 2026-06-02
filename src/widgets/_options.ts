/**
 * Shared helper for widgets that need an enum-like option list (select, radio).
 * Reads either `enum + enumNames` or `oneOf: [{const, title}]`.
 */

import type { JSONSchema7 } from 'json-schema'

export type Option = { value: string; label: string }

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
