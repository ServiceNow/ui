/**
 * The <now-schema-form> child-element DSL.
 *
 * Supported children:
 *   <now-schema-field name="..." [widget=...] [label=...] [read-only] [hidden] [rows=...] />
 *   <now-schema-section [title="..."]>
 *     <now-schema-field ... />
 *   </now-schema-section>
 *
 * Two modes:
 *   - Default (no `selective` flag, no sections): every column from the table
 *     renders. <now-schema-field> children are treated as per-field overrides
 *     (e.g. add a hint, hide one column, change a widget).
 *   - Selective (`selective` flag on the host, OR any <now-schema-section>
 *     present): only the named fields render, in the order written.
 *
 * Field names map to columns in the host table's metadata — the DSL itself is
 * table-agnostic and never names specific fields or tables.
 *
 * Consumer-facing examples live in the package's AGENTS.md.
 */

export type FieldOverride = {
    name: string
    widget?: string
    label?: string
    readOnly?: boolean
    hidden?: boolean
    rows?: number
    /** Small descriptive text shown alongside the label. Overrides sys_dictionary.hint. */
    hint?: string
    /** Placeholder text for empty inputs. */
    placeholder?: string
    /** Static content rendered immediately before the field block (e.g. "$"). */
    addonBefore?: string
    /** Static content rendered immediately after the field block (e.g. "%"). */
    addonAfter?: string
}

export type SectionDef = {
    title?: string
    fields: FieldOverride[]
}

/** Order-preserving list of top-level DSL nodes. */
export type DslNode =
    | { kind: 'field'; field: FieldOverride }
    | { kind: 'section'; section: SectionDef }

export type DslConfig = {
    nodes: DslNode[]
    /** Flat lookup keyed by field name, populated from both ungrouped and grouped fields. */
    overrides: Record<string, FieldOverride>
    /**
     * If true, the form renders only the named children (allow-list mode).
     * Set via the `selective` attribute on <now-schema-form>. The presence of
     * any <now-schema-section> child also implies this mode.
     */
    selective?: boolean
}

/** Widget hints we know how to translate into JSONForms UI Schema options. */
const KNOWN_WIDGETS = new Set(['radio', 'multiline', 'textarea'])

function parseField(el: Element): FieldOverride | null {
    const name = el.getAttribute('name')
    if (!name) {
        console.warn('[now-schema-ui] <now-schema-field> requires a "name" attribute')
        return null
    }
    const widget = el.getAttribute('widget') ?? undefined
    if (widget && !KNOWN_WIDGETS.has(widget)) {
        console.warn(
            `[now-schema-ui] <now-schema-field name="${name}"> uses unknown widget "${widget}". ` +
                `Known widgets: ${[...KNOWN_WIDGETS].join(', ')}. ` +
                `Falling back to the default cell.`
        )
    }
    const rowsAttr = el.getAttribute('rows')
    const rows = rowsAttr ? Number.parseInt(rowsAttr, 10) : NaN
    return {
        name,
        widget,
        label: el.getAttribute('label') ?? undefined,
        readOnly: el.hasAttribute('read-only'),
        hidden: el.hasAttribute('hidden'),
        rows: Number.isFinite(rows) ? rows : undefined,
        hint: el.getAttribute('hint') ?? undefined,
        placeholder: el.getAttribute('placeholder') ?? undefined,
        addonBefore: el.getAttribute('addon-before') ?? undefined,
        addonAfter: el.getAttribute('addon-after') ?? undefined,
    }
}

/**
 * Walk the direct children of the host element and translate them into a DslConfig.
 * Ignores anything that isn't <now-schema-field> or <now-schema-section> (including the
 * React mount-point div appended by the custom element).
 */
export function parseChildren(host: Element): DslConfig {
    const nodes: DslNode[] = []
    const overrides: Record<string, FieldOverride> = {}
    const selective = host.hasAttribute('selective')

    for (const child of Array.from(host.children)) {
        const tag = child.tagName.toLowerCase()

        if (tag === 'now-schema-section') {
            const title = child.getAttribute('title') ?? undefined
            const fields: FieldOverride[] = []
            for (const grand of Array.from(child.children)) {
                if (grand.tagName.toLowerCase() !== 'now-schema-field') continue
                const field = parseField(grand)
                if (!field) continue
                fields.push(field)
                overrides[field.name] = field
            }
            if (fields.length > 0) nodes.push({ kind: 'section', section: { title, fields } })
        } else if (tag === 'now-schema-field') {
            const field = parseField(child)
            if (!field) continue
            nodes.push({ kind: 'field', field })
            overrides[field.name] = field
        }
    }

    return { nodes, overrides, selective }
}

/**
 * Selective mode = allow-list. True when the `selective` flag is set OR any
 * <now-schema-section> child is present (sections only make sense in
 * allow-list mode, so we infer it).
 */
export function isSelectiveMode(config: DslConfig | undefined | null): boolean {
    if (!config) return false
    if (config.selective) return true
    if (config.nodes.some((n) => n.kind === 'section')) return true
    return false
}

/** Flatten the DSL tree into the field-name order the user wrote it in. */
export function collectFieldOrder(config: DslConfig): string[] {
    const order: string[] = []
    for (const node of config.nodes) {
        if (node.kind === 'field') {
            if (!node.field.hidden) order.push(node.field.name)
        } else {
            for (const f of node.section.fields) {
                if (!f.hidden) order.push(f.name)
            }
        }
    }
    return order
}
