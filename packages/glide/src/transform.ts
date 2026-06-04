/**
 * Glide table metadata → JSON Schema + UI Schema.
 *
 * Reads the response from /api/now/ui/meta/{table} and produces:
 *   - a standard-shaped JSON Schema (with our `x-snc-reference` extension
 *     keyword for reference fields, picked up by the reference widget)
 *   - a UI Schema with per-field `'ui:widget'` hints for textarea, password,
 *     etc. — the rest of the rendering is decided by JSON Schema type/format
 *
 * No DSL, no per-component config. Agents customize by editing the schemas
 * the loader returns.
 */

import type { JSONSchema7 } from 'json-schema'
import type { GlideColumnMeta, GlideTableMeta } from './types'
import type { UIOptions } from '@servicenow/now-schema-ui-core'

/**
 * Glide system columns suppressed from the rendered form by default.
 * Most are server-managed (sys_id, sys_created_*, sys_updated_*, sys_mod_count);
 * sys_tags / sys_class_name / sys_domain* are editable in some workflows but
 * rarely useful inline. Agents can re-introduce any of these by editing the
 * returned schema before passing it to <now-schema-form>.
 */
const HIDDEN_BY_DEFAULT = new Set([
    'sys_id',
    'sys_created_by',
    'sys_created_on',
    'sys_updated_by',
    'sys_updated_on',
    'sys_mod_count',
    'sys_tags',
    'sys_class_name',
    'sys_domain',
    'sys_domain_path',
])

/** Internal types that should render as `<textarea>`. */
const MULTILINE_TYPES = new Set([
    'journal',
    'journal_input',
    'journal_list',
    'html',
    'script',
    'script_plain',
    'xml',
])

/** UI Schema shape consumed by `<now-schema-form>`. */
export type UISchema = {
    fields?: Record<string, UIOptions>
}

function hasChoices(col: GlideColumnMeta): boolean {
    const ct = typeof col.choice_type === 'string' ? Number.parseInt(col.choice_type, 10) : col.choice_type
    return !!ct && ct !== 0 && Array.isArray(col.choices) && (col.choices as unknown[]).length > 0
}

function isReferenceField(col: GlideColumnMeta): boolean {
    return typeof col.reference === 'string' && col.reference.length > 0
}

function shouldInclude(col: GlideColumnMeta): boolean {
    if (HIDDEN_BY_DEFAULT.has(col.name)) return false
    // function fields are computed server-side; not editable.
    if ((col as any).is_function) return false
    return true
}

function columnToProperty(col: GlideColumnMeta): JSONSchema7 {
    const base: JSONSchema7 = {
        title: col.label ?? col.name,
    }
    if (col.hint) (base as any).description = col.hint
    if (col.read_only) (base as any).readOnly = true

    // Reference fields are tagged with our extension keyword so the reference
    // widget (Phase 4) can match by tester rather than guessing from format.
    if (isReferenceField(col)) {
        return {
            ...base,
            type: 'string',
            ['x-snc-reference' as any]: {
                table: col.reference,
                displayField: col.reference_display_field ?? 'name',
            },
        } as JSONSchema7
    }

    if (hasChoices(col)) {
        return {
            ...base,
            type: 'string',
            oneOf: (col.choices ?? []).map((c) => ({ const: c.value, title: c.label })),
        } as JSONSchema7
    }

    const t = (col.internal_type ?? col.type ?? '').toLowerCase()
    switch (t) {
        case 'boolean':
            return { ...base, type: 'boolean' }
        case 'integer':
        case 'longint':
            return { ...base, type: 'integer' }
        case 'decimal':
        case 'float':
        case 'price':
        case 'currency':
            return { ...base, type: 'number' }
        case 'glide_date':
            return { ...base, type: 'string', format: 'date' }
        case 'glide_date_time':
        case 'datetime':
        case 'glide_time':
            return { ...base, type: 'string', format: 'date-time' }
        case 'url':
            return { ...base, type: 'string', format: 'uri', maxLength: col.max_length }
        case 'email':
            return { ...base, type: 'string', format: 'email', maxLength: col.max_length }
        case 'journal':
        case 'journal_input':
        case 'journal_list':
        case 'html':
        case 'script':
        case 'script_plain':
        case 'xml':
        case 'password':
        case 'password2':
            return { ...base, type: 'string', maxLength: col.max_length }
        case 'string':
        case 'varchar':
        default:
            return {
                ...base,
                type: 'string',
                ...(col.max_length ? { maxLength: col.max_length } : {}),
            }
    }
}

/**
 * Build a JSON Schema from Glide table metadata. Every non-system column
 * becomes a property; mandatory writable columns go into `required`.
 */
export function glideMetaToJsonSchema(meta: GlideTableMeta): JSONSchema7 {
    const properties: Record<string, JSONSchema7> = {}
    const required: string[] = []

    const cols = meta.columns ?? {}
    for (const name of Object.keys(cols)) {
        const col = { ...cols[name], name } as GlideColumnMeta
        if (!shouldInclude(col)) continue

        properties[name] = columnToProperty(col)
        if (col.mandatory && !col.read_only) required.push(name)
    }

    return {
        type: 'object',
        properties,
        ...(required.length ? { required } : {}),
    }
}

/**
 * Build a UI Schema from Glide metadata. Today this only sets `'ui:widget'`
 * hints for multiline (journal/html/script/xml) and password types — most
 * fields render via the JSON Schema alone.
 */
export function glideMetaToUiSchema(meta: GlideTableMeta): UISchema {
    const fields: Record<string, UIOptions> = {}
    const cols = meta.columns ?? {}

    for (const name of Object.keys(cols)) {
        const col = { ...cols[name], name } as GlideColumnMeta
        if (!shouldInclude(col)) continue

        const ui: UIOptions = {}
        const t = (col.internal_type ?? col.type ?? '').toLowerCase()

        if (MULTILINE_TYPES.has(t)) {
            ui['ui:widget'] = 'textarea'
            ui['ui:options'] = { rows: 4 }
        }
        if (t === 'password' || t === 'password2') {
            ui['ui:widget'] = 'password'
        }

        if (Object.keys(ui).length > 0) fields[name] = ui
    }

    return { fields }
}
