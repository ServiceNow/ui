import type { JsonSchema, UISchemaElement } from '@jsonforms/core'
import type { GlideColumnMeta, GlideRecord, GlideTableMeta } from '../../types'
import type { DslConfig, FieldOverride } from './dsl'
import { isDslConfigActive } from './dsl'

/**
 * Standard Glide system columns suppressed from the form by default.
 * Most are server-managed (sys_id, sys_created_*, sys_updated_*, sys_mod_count);
 * sys_tags / sys_class_name / sys_domain* are editable in some workflows but
 * rarely useful inline. Override via a DSL allow-list to surface any of them.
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

const isChoiceField = (col: GlideColumnMeta): boolean => {
    const ct = typeof col.choice_type === 'string' ? parseInt(col.choice_type, 10) : col.choice_type
    return !!ct && ct !== 0 && Array.isArray(col.choices) && (col.choices as unknown[]).length > 0
}

const isReferenceField = (col: GlideColumnMeta): boolean =>
    typeof col.reference === 'string' && col.reference.length > 0

/**
 * Glide internal_type -> JSON Schema property descriptor.
 * Reference and choice fields are handled upstream by the callers.
 */
function columnToJsonSchemaProperty(col: GlideColumnMeta): JsonSchema {
    const base: JsonSchema = {
        title: col.label ?? col.name,
    }
    if (col.hint) (base as any).description = col.hint
    if (col.read_only) (base as any).readOnly = true

    if (isReferenceField(col)) {
        // Keep it simple: refs are strings on the wire (sys_id).
        // Custom renderer reads x-snc-reference for the display info.
        return {
            ...base,
            type: 'string',
            ['x-snc-reference' as any]: {
                table: col.reference,
                displayField: col.reference_display_field ?? 'name',
            },
        } as JsonSchema
    }

    if (isChoiceField(col)) {
        return {
            ...base,
            type: 'string',
            oneOf: (col.choices ?? []).map((c) => ({ const: c.value, title: c.label })),
        } as JsonSchema
    }

    const internal = (col.internal_type ?? col.type ?? '').toLowerCase()
    switch (internal) {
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
        case 'journal':
        case 'journal_input':
        case 'journal_list':
        case 'html':
        case 'script':
        case 'script_plain':
        case 'xml':
            return { ...base, type: 'string', ['x-snc-multiline' as any]: true, maxLength: col.max_length }
        case 'url':
            return { ...base, type: 'string', format: 'uri', maxLength: col.max_length }
        case 'email':
            return { ...base, type: 'string', format: 'email', maxLength: col.max_length }
        case 'password':
        case 'password2':
            return { ...base, type: 'string', ['x-snc-password' as any]: true, maxLength: col.max_length }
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
 * Skip rules — we deliberately filter at transform time, not in the UI,
 * so the JSON Schema given to JSONForms only contains fields we render.
 */
function shouldInclude(col: GlideColumnMeta): boolean {
    if (HIDDEN_BY_DEFAULT.has(col.name)) return false
    // function fields are computed server-side; not editable.
    if ((col as any).is_function) return false
    return true
}

/**
 * Build a JSON Schema from Glide table metadata.
 *
 * When `config` is active (any <now-schema-field> children present), only those
 * fields end up in the schema, in the order the consumer wrote them. Otherwise
 * every non-hidden column is included.
 */
export function metaToJsonSchema(
    meta: GlideTableMeta,
    config?: DslConfig
): { schema: JsonSchema; fieldOrder: string[] } {
    const cols = meta.columns ?? {}
    const properties: Record<string, JsonSchema> = {}
    const required: string[] = []
    const fieldOrder: string[] = []

    const candidates = pickCandidates(cols, config)
    for (const name of candidates) {
        const col = { ...cols[name], name } as GlideColumnMeta
        const override = config?.overrides[name]

        let prop = columnToJsonSchemaProperty(col)
        if (override?.label) prop = { ...prop, title: override.label } as JsonSchema
        if (override?.readOnly) (prop as any).readOnly = true
        // Hint overrides sys_dictionary.hint as JSON Schema description.
        if (override?.hint !== undefined) (prop as any).description = override.hint

        properties[name] = prop
        fieldOrder.push(name)
        if (col.mandatory && !col.read_only && !override?.readOnly) required.push(name)
    }

    const schema = {
        type: 'object',
        properties,
        ...(required.length ? { required } : {}),
    } as JsonSchema
    return { schema, fieldOrder }
}

function pickCandidates(
    cols: Record<string, GlideColumnMeta>,
    config?: DslConfig
): string[] {
    // include-all mode: every column (minus defaults and explicitly hidden)
    if (config?.includeAll) {
        const hiddenByOverride = new Set(
            Object.values(config.overrides)
                .filter((o) => o.hidden)
                .map((o) => o.name)
        )
        return Object.keys(cols).filter((name) => {
            if (hiddenByOverride.has(name)) return false
            return shouldInclude({ ...cols[name], name } as GlideColumnMeta)
        })
    }

    // allow-list mode: only the fields the consumer named
    if (isDslConfigActive(config)) {
        const out: string[] = []
        for (const node of config!.nodes) {
            if (node.kind === 'field') {
                if (node.field.hidden) continue
                if (cols[node.field.name]) out.push(node.field.name)
                else console.warn(`[now-schema-ui] <now-schema-field name="${node.field.name}"> — no such column on this table.`)
            } else {
                for (const f of node.section.fields) {
                    if (f.hidden) continue
                    if (cols[f.name]) out.push(f.name)
                    else console.warn(`[now-schema-ui] <now-schema-field name="${f.name}"> — no such column on this table.`)
                }
            }
        }
        return out
    }

    // default: every column minus defaults
    return Object.keys(cols).filter((name) => shouldInclude({ ...cols[name], name } as GlideColumnMeta))
}

/**
 * Build a UI Schema.
 *
 *   - No DSL config:   flat VerticalLayout, one Control per field.
 *   - DSL config:      preserves the exact order the consumer wrote, with
 *                      <now-schema-section title="..."> turned into Group layouts.
 *   - Widget hints:    `widget="radio"` → options.format="radio".
 *                      `widget="textarea"`/`"multiline"` → options.multi=true.
 *                      `rows="6"` → options.rows.
 *   - Multiline by default for journal/html/script field types.
 */
export function metaToUiSchema(
    meta: GlideTableMeta,
    fieldOrder: string[],
    config?: DslConfig
): UISchemaElement {
    const cols = meta.columns ?? {}

    // No DSL or include-all: emit a flat VerticalLayout. For include-all,
    // overrides come from config.overrides keyed by name.
    if (!isDslConfigActive(config) || config?.includeAll) {
        if (config?.includeAll && config.nodes.some((n) => n.kind === 'section')) {
            console.warn(
                '[now-schema-ui] <now-schema-section> is ignored when `include-all` is set on <now-schema-form>. ' +
                    'Sections do not compose with override mode — remove them or drop include-all.'
            )
        }
        const elements = fieldOrder.map((name) =>
            makeControl(name, cols[name], config?.overrides[name])
        )
        return { type: 'VerticalLayout', elements } as unknown as UISchemaElement
    }

    // Allow-list mode: preserve the consumer's order and sectioning.
    const visible = new Set(fieldOrder)
    const elements: any[] = []
    for (const node of config!.nodes) {
        if (node.kind === 'field') {
            if (!visible.has(node.field.name)) continue
            elements.push(makeControl(node.field.name, cols[node.field.name], node.field))
        } else {
            const groupElements = node.section.fields
                .filter((f) => visible.has(f.name))
                .map((f) => makeControl(f.name, cols[f.name], f))
            if (groupElements.length === 0) continue
            const group: any = { type: 'Group', elements: groupElements }
            if (node.section.title) group.label = node.section.title
            elements.push(group)
        }
    }
    return { type: 'VerticalLayout', elements } as unknown as UISchemaElement
}

function makeControl(name: string, col: GlideColumnMeta | undefined, override: FieldOverride | undefined): any {
    const internal = (col?.internal_type ?? col?.type ?? '').toLowerCase()
    const isMultilineByType = [
        'journal',
        'journal_input',
        'journal_list',
        'html',
        'script',
        'script_plain',
        'xml',
    ].includes(internal)

    const options: Record<string, unknown> = {}
    if (isMultilineByType) options.multi = true
    if (override?.widget === 'radio') options.format = 'radio'
    if (override?.widget === 'textarea' || override?.widget === 'multiline') options.multi = true
    if (override?.rows) options.rows = override.rows
    // Decorator attributes — read by FieldWrapper for rendering.
    if (override?.placeholder !== undefined) options.placeholder = override.placeholder
    if (override?.addonBefore !== undefined) options.addonBefore = override.addonBefore
    if (override?.addonAfter !== undefined) options.addonAfter = override.addonAfter

    const control: any = { type: 'Control', scope: `#/properties/${name}` }
    if (Object.keys(options).length > 0) control.options = options
    return control
}

/**
 * Coerce a raw Glide field value to the runtime type JSONForms expects.
 *
 * Glide returns *every* scalar as a string ("true", "0", "2018-09-01 04:35:45").
 * JSONForms cells expect proper JS types — boolean, number, ISO date-time, etc.
 * Choice and reference values stay as strings (they match oneOf consts and sys_ids).
 */
function coerceValue(rawValue: unknown, col: GlideColumnMeta): unknown {
    if (rawValue === '' || rawValue == null) return undefined
    if (isChoiceField(col) || isReferenceField(col)) return String(rawValue)

    const t = (col.type ?? col.internal_type ?? '').toLowerCase()
    switch (t) {
        case 'boolean': {
            if (typeof rawValue === 'boolean') return rawValue
            const s = String(rawValue).toLowerCase()
            return s === 'true' || s === '1'
        }
        case 'integer':
        case 'longint': {
            const n = Number.parseInt(String(rawValue), 10)
            return Number.isFinite(n) ? n : undefined
        }
        case 'decimal':
        case 'float':
        case 'currency':
        case 'price': {
            const n = Number.parseFloat(String(rawValue))
            return Number.isFinite(n) ? n : undefined
        }
        case 'glide_date_time':
        case 'datetime':
            // "2018-09-01 04:35:45" -> "2018-09-01T04:35:45" for <input type="datetime-local">
            return String(rawValue).replace(' ', 'T')
        default:
            return String(rawValue)
    }
}

/**
 * Pull a plain { fieldName: value } object out of the GlideRecord response,
 * coerced to the types JSONForms expects.
 *
 * Each Glide field comes back as { value, display_value, link? } — we keep
 * `value` and run it through coerceValue() based on the column's metadata.
 */
export function recordToData(
    record: GlideRecord | null | undefined,
    meta: GlideTableMeta | null | undefined,
    fieldOrder: string[]
): Record<string, unknown> {
    if (!record) return {}
    const out: Record<string, unknown> = {}
    fieldOrder.forEach((name) => {
        const raw = (record as any)[name]
        if (raw == null) {
            out[name] = undefined
            return
        }
        const rawValue = typeof raw === 'object' && 'value' in raw ? (raw as any).value : raw
        const col = meta?.columns?.[name]
        out[name] = col ? coerceValue(rawValue, col as GlideColumnMeta) : rawValue
    })
    return out
}

/**
 * Pull display values for fields that have them (used by the reference renderer).
 */
export function recordToDisplayValues(
    record: GlideRecord | null | undefined,
    fieldOrder: string[]
): Record<string, string> {
    if (!record) return {}
    const out: Record<string, string> = {}
    fieldOrder.forEach((name) => {
        const raw = (record as any)[name]
        if (raw && typeof raw === 'object' && 'display_value' in raw && raw.display_value != null) {
            out[name] = String(raw.display_value)
        }
    })
    return out
}
