/**
 * Library-agnostic schema walker.
 *
 * Given a JSON Schema (object root), produces an ordered list of "field
 * specs" — one per leaf property. Adapters use this to drive their render
 * loop without each one re-implementing object-property traversal.
 *
 * v1 only handles a flat `{ type: 'object', properties: {...} }` root.
 * Nested objects / arrays come later.
 */

import type { JSONSchema7 } from 'json-schema'
import type { UIOptions } from './context'

export type FieldSpec = {
    /** Property name (path key). */
    name: string
    /** Per-field JSON Schema (the value under `properties[name]`). */
    schema: JSONSchema7
    /** Whether this field is in the parent's `required` array. */
    required: boolean
    /** Resolved UI options (looked up from `ui.fields[name]`). */
    ui?: UIOptions
}

export type UISchema = {
    /** Optional per-field hints, keyed by property name. */
    fields?: Record<string, UIOptions>
    /** Optional section/row layout. When present, adapters can render
     * sections + rows instead of the schema's declaration order. */
    layout?: UILayout
}

/**
 * Layout hint: form is laid out as sections; each section is a list of
 * rows; each row is a list of cells (one or more fields per cell).
 * Mirrors the shape returned by the Glide form layout query.
 */
export type UILayout = {
    sections: UISection[]
}

export type UISection = {
    sysId: string
    /** Internal caption (may be empty). */
    caption: string
    /** Display caption shown to the user. */
    captionDisplay: string
    rows: UISectionRow[]
}

export type UISectionRow = UISectionCell[]

export type UISectionCell = {
    fields: string[]
}

/**
 * Flatten a JSON Schema object root into an ordered list of field specs.
 * Returns [] for non-object schemas.
 */
export function walkSchema(schema: JSONSchema7, ui?: UISchema): FieldSpec[] {
    if (!schema || schema.type !== 'object' || !schema.properties) return []
    const required = new Set(Array.isArray(schema.required) ? schema.required : [])
    const fields = ui?.fields ?? {}
    const out: FieldSpec[] = []
    for (const name of Object.keys(schema.properties)) {
        const prop = schema.properties[name]
        if (typeof prop !== 'object' || prop === null) continue
        out.push({
            name,
            schema: prop as JSONSchema7,
            required: required.has(name),
            ui: fields[name],
        })
    }
    return out
}
