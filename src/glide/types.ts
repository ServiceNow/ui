/**
 * Shapes returned by glide-ng REST APIs we depend on.
 * Loose typing on purpose — Glide field metadata is open-ended.
 */

export interface GlideChoice {
    value: string
    label: string
    rawLabel?: string
}

export interface GlideColumnMeta {
    name: string
    label?: string
    type?: string
    base_type?: string
    internal_type?: string
    mandatory?: boolean
    read_only?: boolean
    max_length?: number
    hint?: string
    default?: unknown
    attributes?: string
    column_type?: string
    reference?: string
    reference_display_field?: string
    reference_attributes?: Record<string, unknown>
    choice_type?: number | string
    choices?: GlideChoice[] | null
    filterable?: boolean
    [extra: string]: unknown
}

export interface GlideTableMeta {
    tableName?: string
    columns: Record<string, GlideColumnMeta>
    [extra: string]: unknown
}

/**
 * Single record field shape when sysparm_display_value=all.
 * Each field comes back as { value, display_value, ... } (plus link for refs).
 */
export interface GlideFieldValue {
    value: string
    display_value?: string
    link?: string
}

export type GlideRecord = Record<string, GlideFieldValue | string | number | boolean | null> & {
    display_value?: string
}
