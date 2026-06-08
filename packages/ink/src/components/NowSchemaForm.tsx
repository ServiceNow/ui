/**
 * <NowSchemaForm> — schema-driven form for the terminal (Ink).
 *
 * Same two-mode API as the React adapter:
 *
 *   1. Table mode (Glide-backed) — fetches schema + record, saves on submit.
 *        <NowSchemaForm table="sys_user" sysId={sysId} />
 *      (Needs a ServiceNow runtime for `sn-http-request`; on-platform only.)
 *
 *   2. Schema mode (BYO) — consumer supplies schema + data.
 *        <NowSchemaForm schema={schema} ui={ui} data={data} onChange={setData} />
 *
 * Layout — sections become a primary (inline) block plus extra captioned
 * sections below it: one as a labelled block, two or more as a tab group.
 * Each section's rows split into side-by-side columns.
 *
 * Interaction model — the form owns one keyboard stream (`useInput`):
 *   ↑ / ↓            move between rows (and stacked fields within a cell)
 *   ← / →            move between columns; switch tabs on the tab strip;
 *                    change selects / radios / booleans while editing
 *   Tab / Shift+Tab  step through every field in reading order
 *   Enter            edit the focused field / activate the tab / submit
 *   Esc              leave edit mode, else exit the form (`onExit`)
 *   Del / Backspace  clear the highlighted field
 *   (typing)         edits the focused text field (via ink-text-input)
 *
 * Read-only, reference, and custom-render fields are skipped by focus
 * navigation. Other keys are left alone for a host app to use.
 */

import {
    Children,
    isValidElement,
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ReactElement,
    type ReactNode,
} from 'react'
import { Box, Text, useInput, useStdin, useStdout } from 'ink'
import type { JSONSchema7 } from 'json-schema'
import type { UIOptions } from '@servicenow/now-schema-ui-core'
import { optionsOf, walkSchema, type UISchema } from '@servicenow/now-schema-ui-core'
import { FormContext } from './FormContext'
import { NowSchemaField, type NowSchemaFieldProps } from './NowSchemaField'
import { dispatchWidget } from '../registry'
import type { InkWidget, InkWidgetContext } from '../widget-types'
import { useGlideForm } from '../hooks/useGlideForm'
import { useGlideSubmit } from '../hooks/useGlideSubmit'

/**
 * Argument passed to a consumer's `onSubmit`. Same contract as the React
 * adapter: the default save runs AFTER your handler resolves, UNLESS you
 * call `preventDefault()`. Async work is awaited first.
 *
 * ```tsx
 * onSubmit={async ({ data }) => { await validate(data) }}            // chain
 * onSubmit={({ preventDefault }) => preventDefault()}                // stop
 * onSubmit={({ data, preventDefault }) => {
 *     preventDefault(); myApi.save(data)                              // replace
 * }}
 * ```
 *
 * - Throwing from the handler prevents the default; the error becomes
 *   `submitError` on the form.
 * - `preventDefault()` is idempotent.
 * - In schema mode (BYO) there's no default save; `preventDefault` is
 *   a no-op.
 * - To transform `data` before saving, call `preventDefault()` and use
 *   `useGlideSubmit`'s `submit` with the transformed object.
 */
export type SubmitEvent = {
    /** Current form values at the moment the user pressed Save / Ctrl+S. */
    data: Record<string, unknown>
    /**
     * Skip the auto-wired default save (Glide save + reload in table
     * mode). No-op in schema mode (BYO — no default).
     */
    preventDefault: () => void
}

type SubmitHandler = (event: SubmitEvent) => void | Promise<void>

type CommonProps = {
    /** Show only the fields listed in <NowSchemaField> children, in markup order. */
    selective?: boolean
    /**
     * Submit handler. Receives `{ data, preventDefault }`. The auto-wired
     * default save (Glide, table mode) runs after this resolves UNLESS the
     * consumer calls `preventDefault()`. Omit this prop to run the default
     * with no intercept.
     */
    onSubmit?: SubmitHandler
    /**
     * Called when the user presses Esc while not editing a field — e.g. to
     * leave the form and return to a list. (While editing, Esc just exits edit
     * mode.) When omitted, Esc in navigation mode does nothing.
     */
    onExit?: () => void
    /** Label for the submit hint. Defaults to "Save". */
    submitLabel?: string
    /**
     * Max lines the scrollable field area may occupy. The form keeps the
     * focused field in view and scrolls the rest. Defaults to the terminal
     * height minus room for the surrounding chrome.
     */
    viewportRows?: number
    children?: ReactNode
}

type TableModeProps = CommonProps & {
    table: string
    sysId: string
    schema?: never
    ui?: never
    data?: never
    defaultData?: never
    onChange?: never
    displayValues?: never
}

type SchemaModeProps = CommonProps & {
    table?: never
    sysId?: never
    schema: JSONSchema7
    ui?: UISchema
    /** Controlled data. If provided, also provide onChange. */
    data?: Record<string, unknown>
    /** Uncontrolled initial data. */
    defaultData?: Record<string, unknown>
    onChange?: (data: Record<string, unknown>, change: { field: string; value: unknown }) => void
    /** Resolved labels for reference-type fields. */
    displayValues?: Record<string, string>
}

export type NowSchemaFormProps = TableModeProps | SchemaModeProps

type FieldOverride = { props: NowSchemaFieldProps }

/** A field resolved to its schema + merged UI + dispatched widget. */
type ResolvedField = {
    name: string
    schema: JSONSchema7
    ui?: UIOptions
    required: boolean
    override?: FieldOverride
    widget: InkWidget
    focusable: boolean
}

/** One rendered row of the form. A fields row holds one or more columns, each
 *  a top-to-bottom stack of field names (the platform's row → cell layout). */
type VisualRow =
    | { kind: 'caption'; key: string; text: string }
    | { kind: 'fields'; key: string; columns: string[][] }
    | { kind: 'tabs'; key: string }
    | { kind: 'submit'; key: string }

/** Cursor position: a field at (visual row, column, sub-index within the cell). */
type Pos = { row: number; col: number; sub: number }

/** True when `a` points at the same field as `b`. */
function samePos(a: Pos | null, b: Pos): boolean {
    return !!a && a.row === b.row && a.col === b.col && a.sub === b.sub
}

/** Index of the column nearest `target` holding at least one focusable field, or -1. */
function nearestCol(cols: string[][], target: number): number {
    if (cols[target]?.length) return target
    for (let d = 1; d < cols.length; d++) {
        if (cols[target - d]?.length) return target - d
        if (cols[target + d]?.length) return target + d
    }
    return -1
}

/** Sentinel selection id for the Save button (not a real field name). */
const SUBMIT = ' submit'
const TABS = ' tabs'

/** Smallest a side-by-side column may shrink to before it stops dividing evenly. */
const MIN_COL_WIDTH = 18

/** Stable empty display-values default, so an omitted prop keeps the same
 *  reference across renders (a fresh `{}` would retrigger reference effects). */
const EMPTY_DISPLAY_VALUES: Record<string, string> = {}

/**
 * A button / tab rendered as a filled cell so it reads as a real button in the
 * terminal: a coloured face that the caller recolours when `pressed` (the
 * active tab, or the focused Save button) for "pushed in" feedback.
 */
function ShadowButton({
    label,
    bg,
    fg,
    pressed,
}: {
    label: string
    bg: string
    fg: string
    pressed: boolean
}) {
    const face = ` ${label} `
    if (pressed) {
        // Pushed in: drop down/right onto where the shadow was, no shadow.
        return (
            <Box flexDirection="column">
                <Box backgroundColor={bg} paddingLeft={1} paddingRight={1}>
                    <Text color={fg} bold>
                        {face}
                    </Text>
                </Box>
            </Box>
        )
    }
    // Raised: face on top, shadow on the bottom + right edges.
    return (
        <Box flexDirection="column">
            <Box backgroundColor={bg} paddingLeft={1} paddingRight={1}>
                <Text color={fg} bold>
                    {face}
                </Text>
            </Box>
        </Box>
    )
}

export function NowSchemaForm(props: NowSchemaFormProps) {
    return 'table' in props && typeof props.table === 'string' ? (
        <GlideBackedForm {...(props as TableModeProps)} />
    ) : (
        <SchemaDrivenForm {...(props as SchemaModeProps)} />
    )
}

/* ─── table mode wrapper ─── */

function GlideBackedForm(props: TableModeProps) {
    const { table, sysId, onSubmit, onExit, selective, submitLabel, viewportRows, children } = props
    const { form, error, reload } = useGlideForm(table, sysId)
    const { submit } = useGlideSubmit(table, sysId)
    const [data, setData] = useState<Record<string, unknown>>({})

    useEffect(() => {
        if (form) setData(form.data)
    }, [form])

    // Save, then re-fetch so the form reflects whatever the server changed
    // (derived/recalculated fields, normalized values). Reload only on success,
    // so a failed save keeps the user's edits intact. A consumer-supplied
    // onSubmit owns its own refresh, so we don't reload after it.
    const saveAndRefresh = useCallback(
        async (next: Record<string, unknown>) => {
            await submit(next)
            await reload()
        },
        [submit, reload]
    )

    if (error) {
        return (
            <Text color="red">
                Error loading {table}: {error}
            </Text>
        )
    }
    if (!form) {
        return <Text dimColor>Loading…</Text>
    }

    return (
        <SchemaDrivenForm
            schema={form.schema}
            ui={form.ui}
            data={data}
            onChange={(next) => setData(next)}
            displayValues={form.displayValues}
            onSubmit={onSubmit}
            defaultSave={saveAndRefresh}
            onExit={onExit}
            selective={selective}
            submitLabel={submitLabel}
            viewportRows={viewportRows}
            glideTable={table}
            glideSysId={sysId}
        >
            {children}
        </SchemaDrivenForm>
    )
}

/* ─── schema-mode renderer ─── */

type SchemaDrivenFormProps = SchemaModeProps & {
    glideTable?: string
    glideSysId?: string
    /** Auto-wired Glide save threaded from the table-mode wrapper. */
    defaultSave?: (data: Record<string, unknown>) => Promise<void>
}

function SchemaDrivenForm(props: SchemaDrivenFormProps) {
    const {
        schema,
        ui = {},
        data,
        defaultData,
        onChange,
        displayValues = EMPTY_DISPLAY_VALUES,
        selective = false,
        onSubmit,
        onExit,
        submitLabel = 'Save',
        viewportRows,
        glideTable,
        glideSysId,
        defaultSave,
        children,
    } = props

    // True when ANY submit path exists (consumer onSubmit or auto-wired default).
    const hasSubmit = !!onSubmit || !!defaultSave

    const isControlled = data !== undefined
    const [internalData, setInternalData] = useState<Record<string, unknown>>(defaultData ?? {})
    const currentData = isControlled ? data : internalData

    // Tracks whether the form has unsaved edits since load / last save. Every
    // mutation flows through setValue, so flagging it here is enough to drive
    // the top status indicator.
    const [dirty, setDirty] = useState(false)
    const setValue = useCallback(
        (name: string, value: unknown) => {
            const next = { ...currentData, [name]: value }
            if (!isControlled) setInternalData(next)
            onChange?.(next, { field: name, value })
            setDirty(true)
            setSaved(false)
        },
        [currentData, isControlled, onChange]
    )

    // Display labels picked at runtime (e.g. a reference selection). The form
    // owns them so they survive a field scrolling out of the windowed viewport
    // and remounting — local widget state would be lost on unmount, dropping
    // the label back to the raw sys_id. Merged over the server's initial labels.
    const [displayOverrides, setDisplayOverrides] = useState<Record<string, string>>({})
    // Drop runtime label overrides whenever a fresh set of server display
    // values arrives (initial load, and after a post-save reload) so the
    // server's labels become authoritative again — otherwise a stale pick
    // would shadow a value the server recalculated. `displayValues` is stable
    // between loads (it isn't rebuilt on keystrokes), so this won't fire mid-edit.
    useEffect(() => {
        setDisplayOverrides({})
    }, [displayValues])
    const effectiveDisplayValues = useMemo(
        () => ({ ...displayValues, ...displayOverrides }),
        [displayValues, displayOverrides]
    )
    const setDisplayValue = useCallback(
        (name: string, label: string) => setDisplayOverrides((prev) => ({ ...prev, [name]: label })),
        []
    )

    const overrides = useMemo(() => extractOverrides(children), [children])

    // Ordered field names, accounting for selective mode / section layout.
    const orderedNames = useMemo<string[]>(() => {
        const props = (schema.properties ?? {}) as Record<string, JSONSchema7>
        if (selective) {
            return overrides.order.filter((name) => name in props)
        }
        const sections = ui.layout?.sections
        if (sections?.length) {
            const names: string[] = []
            for (const section of sections) {
                for (const row of section.rows) {
                    for (const cell of row) {
                        for (const name of cell.fields) {
                            if (name in props) names.push(name)
                        }
                    }
                }
            }
            return names
        }
        return walkSchema(schema, ui).map((f) => f.name)
    }, [schema, ui, selective, overrides])

    // Resolve every ordered field to its widget once per data-independent change.
    const resolved = useMemo<Record<string, ResolvedField>>(() => {
        const props = (schema.properties ?? {}) as Record<string, JSONSchema7>
        const required = new Set(Array.isArray(schema.required) ? schema.required : [])
        const uiFields = ui.fields ?? {}
        const out: Record<string, ResolvedField> = {}
        for (const name of orderedNames) {
            const prop = props[name]
            if (!prop) continue
            const override = overrides.byName[name]
            const mergedUi = mergeUi(uiFields[name], override?.props)
            // A custom-render field owns its own UI and isn't part of focus nav.
            if (override?.props.render) {
                out[name] = {
                    name,
                    schema: prop,
                    ui: mergedUi,
                    required: required.has(name),
                    override,
                    widget: CUSTOM_RENDER_WIDGET,
                    focusable: false,
                }
                continue
            }
            const widget = dispatchWidget(prop, mergedUi)
            const ctx = baseCtx(name, prop, mergedUi, required.has(name), glideTable, glideSysId)
            const focusable = widget.focusable ? widget.focusable(ctx) : !!widget.handleInput
            out[name] = { name, schema: prop, ui: mergedUi, required: required.has(name), override, widget, focusable }
        }
        return out
    }, [schema, ui, orderedNames, overrides, glideTable, glideSysId])

    // Submit flow.
    const [submitting, setSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState<string | null>(null)
    const [saved, setSaved] = useState(false)
    const doSubmit = useCallback(async () => {
        if (!hasSubmit || submitting) return
        setSubmitting(true)
        setSubmitError(null)
        setSaved(false)
        try {
            let defaultPrevented = false
            if (onSubmit) {
                await onSubmit({
                    data: currentData,
                    preventDefault: () => {
                        defaultPrevented = true
                    },
                })
            }
            if (!defaultPrevented && defaultSave) {
                await defaultSave(currentData)
            }
            setSaved(true)
            setDirty(false)
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : String(err))
        } finally {
            setSubmitting(false)
        }
    }, [hasSubmit, onSubmit, defaultSave, submitting, currentData])

    const ctxForField = useCallback(
        (field: ResolvedField): InkWidgetContext => ({
            name: field.name,
            schema: field.schema,
            ui: field.ui,
            value: currentData[field.name],
            setValue: (next: unknown) => setValue(field.name, next),
            displayValue: effectiveDisplayValues[field.name],
            setDisplayValue: (label: string) => setDisplayValue(field.name, label),
            required: field.required,
            table: glideTable,
            sysId: glideSysId,
        }),
        [currentData, effectiveDisplayValues, setValue, setDisplayValue, glideTable, glideSysId]
    )

    // ── layout model ──────────────────────────────────────────────────────
    // Sections drive the layout when present. The primary section (empty
    // internal caption) renders inline at the top; extra captioned sections
    // render below it — one as a labelled block, two or more as a tab group
    // (matching the platform form). Within a section, each layout row splits
    // into columns. No sections (BYO / selective) → a simple one-column stack.
    const sections = !selective && ui.layout?.sections?.length ? ui.layout.sections : null
    const primarySections = useMemo(
        () => (sections ? sections.filter((s) => !s.caption?.trim()) : []),
        [sections]
    )
    const tabSections = useMemo(
        () => (sections ? sections.filter((s) => s.caption?.trim()) : []),
        [sections]
    )
    const [activeTab, setActiveTab] = useState(0)
    useEffect(() => {
        setActiveTab((t) => Math.min(Math.max(0, t), Math.max(0, tabSections.length - 1)))
    }, [tabSections.length])

    const visualRows = useMemo<VisualRow[]>(() => {
        const out: VisualRow[] = []
        const pushSection = (section: (typeof primarySections)[number], prefix: string) => {
            section.rows.forEach((row, rIdx) => {
                const columns = row.map((cell) => cell.fields.filter((n) => resolved[n]))
                if (columns.some((c) => c.length > 0)) {
                    out.push({ kind: 'fields', key: `${prefix}-r${rIdx}`, columns })
                }
            })
        }
        if (sections) {
            primarySections.forEach((s, i) => pushSection(s, `p${s.sysId || i}`))
            if (tabSections.length === 1) {
                const only = tabSections[0]
                out.push({ kind: 'caption', key: `cap-${only.sysId || 0}`, text: only.captionDisplay })
                pushSection(only, 't0')
            } else if (tabSections.length >= 2) {
                out.push({ kind: 'tabs', key: TABS })
                pushSection(tabSections[activeTab] ?? tabSections[0], `t${activeTab}`)
            }
        } else {
            for (const n of orderedNames) if (resolved[n]) out.push({ kind: 'fields', key: n, columns: [[n]] })
        }
        if (hasSubmit) out.push({ kind: 'submit', key: SUBMIT })
        return out
    }, [sections, primarySections, tabSections, activeTab, orderedNames, resolved, hasSubmit])

    // Focusable field names per column for a fields row (skips read-only / display).
    const focusableCols = useCallback(
        (vr: VisualRow): string[][] =>
            vr.kind === 'fields' ? vr.columns.map((col) => col.filter((n) => resolved[n]?.focusable)) : [],
        [resolved]
    )

    // Reading-order list of every selectable stop (each focusable field, the
    // tab strip, the Save button) — drives Tab / Shift+Tab.
    const linearStops = useMemo<Pos[]>(() => {
        const out: Pos[] = []
        visualRows.forEach((vr, r) => {
            if (vr.kind === 'fields') {
                focusableCols(vr).forEach((col, c) => col.forEach((_n, s) => out.push({ row: r, col: c, sub: s })))
            } else if (vr.kind === 'tabs' || vr.kind === 'submit') {
                out.push({ row: r, col: 0, sub: 0 })
            }
        })
        return out
    }, [visualRows, focusableCols])
    const firstStop = (): Pos | null => linearStops[0] ?? null

    // Two-mode interaction: a highlighted "selected" cursor (navigation), and an
    // "editing" flag once the user presses Enter on a field.
    const [sel, setSel] = useState<Pos | null>(null)
    const [editing, setEditing] = useState(false)
    // Initialize / re-validate the cursor when the layout changes (first load,
    // tab switch, field set shrinks).
    useEffect(() => {
        setSel((prev) => {
            if (!prev) return firstStop()
            const vr = visualRows[prev.row]
            if (!vr) return firstStop()
            if (vr.kind === 'tabs' || vr.kind === 'submit') return prev
            if (vr.kind === 'fields') {
                const cols = focusableCols(vr)
                if (cols[prev.col]?.[prev.sub]) return prev
                const c = nearestCol(cols, prev.col)
                if (c >= 0) return { row: prev.row, col: c, sub: Math.min(prev.sub, cols[c].length - 1) }
            }
            return firstStop()
        })
        // firstStop reads linearStops, captured via visualRows dep.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visualRows, focusableCols])

    // `stdin.isTTY` is `undefined` (not `false`) without a TTY, so coerce —
    // `useInput`/<TextInput> only skip raw mode on a strict `isActive === false`.
    const interactive = Boolean(useStdin().isRawModeSupported)
    const isEditing = interactive && editing
    // Without a TTY there's no keyboard; drop selection so the form still renders.
    const curRow = interactive && sel ? visualRows[sel.row] : undefined
    const selectedName =
        curRow?.kind === 'fields' ? (focusableCols(curRow)[sel!.col]?.[sel!.sub] ?? null) : null
    const tabsSelected = curRow?.kind === 'tabs'
    const submitSelected = curRow?.kind === 'submit'
    const selectedField = selectedName ? resolved[selectedName] : undefined

    // Tab / Shift+Tab: step through every stop in reading order.
    const moveLinear = (delta: number) => {
        setEditing(false)
        setSel((prev) => {
            if (linearStops.length === 0) return prev
            if (!prev) return delta > 0 ? linearStops[0] : linearStops[linearStops.length - 1]
            const i = linearStops.findIndex((p) => samePos(prev, p))
            const next = Math.min(linearStops.length - 1, Math.max(0, (i < 0 ? 0 : i) + delta))
            return linearStops[next]
        })
    }

    // ↑/↓: move within the current cell's stacked fields, else to the nearest
    // column of the adjacent navigable row (the tab strip / Save button included).
    const moveVertical = (delta: number) => {
        setEditing(false)
        setSel((prev) => {
            if (!prev) return firstStop()
            const vr = visualRows[prev.row]
            if (vr?.kind === 'fields') {
                const cols = focusableCols(vr)
                const nextSub = prev.sub + delta
                if (nextSub >= 0 && nextSub < (cols[prev.col]?.length ?? 0)) return { ...prev, sub: nextSub }
            }
            for (let r = prev.row + delta; r >= 0 && r < visualRows.length; r += delta) {
                const row = visualRows[r]
                if (row.kind === 'tabs' || row.kind === 'submit') return { row: r, col: 0, sub: 0 }
                if (row.kind === 'fields') {
                    const cols = focusableCols(row)
                    const c = nearestCol(cols, prev.col)
                    if (c >= 0) return { row: r, col: c, sub: delta > 0 ? 0 : cols[c].length - 1 }
                }
            }
            return prev
        })
    }

    // ←/→: on the tab strip, switch section; on a fields row, move between columns.
    const moveHorizontal = (delta: number) => {
        const vr = sel ? visualRows[sel.row] : undefined
        if (!vr) return
        if (vr.kind === 'tabs') {
            setActiveTab((t) => Math.min(tabSections.length - 1, Math.max(0, t + delta)))
            return
        }
        if (vr.kind !== 'fields') return
        setEditing(false)
        setSel((prev) => {
            if (!prev) return prev
            const row = visualRows[prev.row]
            if (row.kind !== 'fields') return prev
            const cols = focusableCols(row)
            for (let c = prev.col + delta; c >= 0 && c < cols.length; c += delta) {
                if (cols[c].length) return { row: prev.row, col: c, sub: Math.min(prev.sub, cols[c].length - 1) }
            }
            return prev
        })
    }

    useInput(
        (input, key) => {
            // Ctrl+S saves from anywhere (navigation or mid-edit), the same path
            // as the Save button. Only when there's a submit handler to run.
            if (key.ctrl && (input === 's' || input === 'S') && hasSubmit) {
                void doSubmit()
                return
            }
            // Escape leaves edit mode but keeps the field highlighted, so the
            // arrows navigate again. With nothing being edited it exits the form
            // (e.g. back to a list), when the host wired `onExit`.
            if (key.escape) {
                if (editing) setEditing(false)
                else onExit?.()
                return
            }
            if (key.tab) {
                moveLinear(key.shift ? -1 : 1)
                return
            }
            // Del / Backspace on a highlighted (but not actively edited) field
            // clears its value — and any picked display label with it.
            if ((key.delete || key.backspace) && !isEditing && selectedField) {
                setValue(selectedField.name, '')
                setDisplayValue(selectedField.name, '')
                return
            }
            if (isEditing && selectedField) {
                // Enter commits and leaves edit — unless the widget owns Enter
                // (a reference dropdown picks the highlighted match instead).
                if (key.return && !selectedField.widget.capturesInput?.(ctxForField(selectedField))) {
                    setEditing(false)
                    return
                }
                // Route the keystroke to the field (selects/booleans/radios).
                // Text + reference widgets read input via their own useInput.
                selectedField.widget.handleInput?.(ctxForField(selectedField), input, key)
                return
            }
            // Navigation mode: ↑/↓ rows + stacked fields, ←/→ columns + tabs.
            if (key.upArrow) return moveVertical(-1)
            if (key.downArrow) return moveVertical(1)
            if (key.leftArrow) return moveHorizontal(-1)
            if (key.rightArrow) return moveHorizontal(1)
            if (key.return) {
                if (submitSelected) void doSubmit()
                else if (selectedField) setEditing(true)
                return
            }
        },
        { isActive: interactive }
    )

    const renderField = (name: string): ReactNode => {
        const field = resolved[name]
        if (!field) return null
        const focused = selectedName === name
        const active = isEditing && selectedName === name
        const ctx = ctxForField(field)
        // A column wrapper constrains the widget to its column's width so its
        // text wraps; a default (row) box would size to content and overflow
        // into the neighbouring column.
        if (field.override?.props.render) {
            return (
                <Box key={name} flexDirection="column">
                    {field.override.props.render({ ...ctx, focused })}
                </Box>
            )
        }
        return (
            <Box key={name} flexDirection="column">
                {field.widget.render(ctx, { focused, active })}
            </Box>
        )
    }

    const fieldHeight = useCallback(
        (name: string): number => {
            const field = resolved[name]
            if (!field) return 1
            if (field.override?.props.render) return 2
            const s = field.schema
            const hint = (field.ui?.['ui:description'] ?? s.description) ? 1 : 0
            const active = isEditing && selectedName === name
            if (s && typeof s === 'object' && 'x-snc-reference' in s) return active ? 11 : 2
            if (field.ui?.['ui:widget'] === 'radio') return 1 + optionsOf(s).length + hint + 1
            if (s.type === 'boolean') return 1 + hint + 1
            return 1 /* label */ + 1 /* control */ + hint + 1 /* margin */
        },
        [resolved, selectedName, isEditing]
    )

    const rowHeight = useCallback(
        (vr: VisualRow): number => {
            if (vr.kind === 'caption') return 2
            // Two-line button (face + shadow) plus its top margin.
            if (vr.kind === 'submit') return 3
            // Two-line tabs (+ bottom margin), plus the hint line when focused.
            if (vr.kind === 'tabs') return tabsSelected ? 4 : 3
            // Tallest column (each column is a vertical stack of its fields).
            return Math.max(1, ...vr.columns.map((col) => col.reduce((sum, n) => sum + fieldHeight(n), 0)))
        },
        [fieldHeight, tabsSelected]
    )

    // Available lines for the scroll body. Default to the terminal height minus
    // room for the surrounding chrome (status line/header/footer/submit/indicators).
    const { stdout } = useStdout()
    const body = Math.max(4, viewportRows ?? (stdout?.rows ?? 24) - 11)
    const termWidth = stdout?.columns ?? 80

    // Scroll window: keep the focused row visible, scrolling the rest.
    const [scrollStart, setScrollStart] = useState(0)
    const windowEnd = useCallback(
        (start: number): number => {
            let used = 0
            let i = start
            for (; i < visualRows.length; i++) {
                used += rowHeight(visualRows[i])
                if (used > body && i > start) break
            }
            return Math.max(start + 1, i)
        },
        [visualRows, rowHeight, body]
    )
    useEffect(() => {
        if (!interactive || !sel) return
        const focusIdx = sel.row
        setScrollStart((prev) => {
            let start = Math.min(prev, focusIdx)
            while (focusIdx >= windowEnd(start)) start++
            // Keep a section caption / tab strip visible above the window.
            const above = visualRows[start - 1]
            if (start > 0 && (above?.kind === 'caption' || above?.kind === 'tabs') && windowEnd(start - 1) > focusIdx) {
                start -= 1
            }
            return start
        })
    }, [sel, visualRows, body, interactive, windowEnd])

    const end = windowEnd(scrollStart)
    // Non-interactive (no TTY): render everything so the full frame prints.
    const start = interactive ? scrollStart : 0
    const visible = interactive ? visualRows.slice(start, end) : visualRows
    const moreAbove = start
    const moreBelow = visualRows.length - end

    const renderSubmit = (): ReactNode => (
        // The button looks "pressed" when it's the current selection, so Tab
        // landing on it (and Enter to fire) is obvious. Green raised → bright
        // green pressed.
        <Box key={SUBMIT} marginTop={1}>
            <ShadowButton
                label={submitting ? 'Saving…' : submitLabel}
                bg={submitSelected ? 'greenBright' : 'green'}
                fg="black"
                pressed={submitSelected}
            />
        </Box>
    )

    const renderTabs = (key: string): ReactNode => (
        <Box key={key} flexDirection="column" marginBottom={1}>
            <Box>
                {/* Left gutter aligned to the tabs' two-line height. */}
                <Box flexDirection="column" marginRight={1}>
                    <Text color="cyan">{tabsSelected ? '❯' : ' '}</Text>
                    <Text>{' '}</Text>
                </Box>
                {tabSections.map((s, i) => {
                    const active = i === activeTab
                    return (
                        <Box key={s.sysId || i} marginRight={1}>
                            <ShadowButton
                                label={s.captionDisplay}
                                // Active tab is pressed in (cyan, no shadow);
                                // inactive tabs are raised blue with a shadow.
                                bg={active ? 'cyan' : 'blue'}
                                fg={active ? 'black' : 'white'}
                                pressed={active}
                            />
                        </Box>
                    )
                })}
            </Box>            
        </Box>
    )

    const renderVisualRow = (vr: VisualRow): ReactNode => {
        if (vr.kind === 'caption') {
            return (
                <Box key={vr.key} marginBottom={1}>
                    <Text bold color="magenta">
                        ▌ {vr.text}
                    </Text>
                </Box>
            )
        }
        if (vr.kind === 'tabs') return renderTabs(vr.key)
        if (vr.kind === 'submit') return renderSubmit()
        // Fields row: single column stacks vertically; multiple sit side by side.
        if (vr.columns.length <= 1) {
            return (
                <Box key={vr.key} flexDirection="column">
                    {vr.columns[0]?.map(renderField)}
                </Box>
            )
        }
        // Explicit per-column width: flexGrow/flexBasis lets long content
        // (emails, sys_ids) push a column past its share and overlap the next.
        // Divide the terminal evenly, with a floor so columns stay readable.
        const n = vr.columns.length
        const gap = 2
        const colWidth = Math.max(MIN_COL_WIDTH, Math.floor((termWidth - gap * (n - 1)) / n))
        return (
            <Box key={vr.key}>
                {vr.columns.map((col, ci) => (
                    <Box
                        key={ci}
                        flexDirection="column"
                        flexShrink={0}
                        width={colWidth}
                        marginRight={ci < n - 1 ? gap : 0}
                    >
                        {col.map(renderField)}
                    </Box>
                ))}
            </Box>
        )
    }

    const ctxValue = useMemo(
        () => ({
            schema,
            ui,
            data: currentData,
            displayValues: effectiveDisplayValues,
            setValue,
            table: glideTable,
            sysId: glideSysId,
        }),
        [schema, ui, currentData, effectiveDisplayValues, setValue, glideTable, glideSysId]
    )

    // Top-of-form status: save errors win, then in-flight, then dirty/saved/clean.
    const status: { icon: string; text: string; color: string } = submitError
        ? { icon: '✗', text: submitError, color: 'red' }
        : submitting
          ? { icon: '●', text: 'Saving…', color: 'yellow' }
          : dirty
            ? { icon: '●', text: 'Unsaved changes', color: 'yellow' }
            : saved
              ? { icon: '✓', text: 'Saved', color: 'green' }
              : { icon: '○', text: 'No changes', color: 'gray' }

    return (
        <FormContext.Provider value={ctxValue}>
            <Box flexDirection="column">
                <Box marginBottom={1}>
                    <Text color={status.color} bold>
                        {status.icon} {status.text}
                    </Text>
                </Box>
                {interactive && moreAbove > 0 ? (
                    <Text dimColor>↑ {moreAbove} more above</Text>
                ) : null}
                <Box flexDirection="column" height={interactive ? body : undefined} overflow="hidden">
                    {visible.map(renderVisualRow)}
                </Box>
                {interactive && moreBelow > 0 ? (
                    <Text dimColor>↓ {moreBelow} more below</Text>
                ) : null}

                {!interactive ? (
                    <Text color="yellow">(no interactive TTY — keyboard input is disabled)</Text>
                ) : null}
            </Box>
        </FormContext.Provider>
    )
}

/** Placeholder widget for custom-render fields (never invoked — render path forks first). */
const CUSTOM_RENDER_WIDGET: InkWidget = {
    focusable: () => false,
    render: () => null,
}

function baseCtx(
    name: string,
    schema: JSONSchema7,
    ui: UIOptions | undefined,
    required: boolean,
    table?: string,
    sysId?: string
): InkWidgetContext {
    return { name, schema, ui, value: undefined, setValue: () => {}, required, table, sysId }
}

/* ─── helpers (shared shape with the React adapter) ─── */

function extractOverrides(children: ReactNode): {
    order: string[]
    byName: Record<string, FieldOverride>
} {
    const order: string[] = []
    const byName: Record<string, FieldOverride> = {}
    Children.forEach(children, (child) => {
        if (!isValidElement(child)) return
        if ((child as ReactElement).type !== NowSchemaField) return
        const props = child.props as NowSchemaFieldProps
        if (!props.name || props.name in byName) return
        order.push(props.name)
        byName[props.name] = { props }
    })
    return { order, byName }
}

function mergeUi(
    baseUi: UIOptions | undefined,
    overrideProps: NowSchemaFieldProps | undefined
): UIOptions | undefined {
    if (!overrideProps) return baseUi
    const { 'ui:options': baseNestedOpts, ...baseRest } = baseUi ?? {}
    const { 'ui:options': overrideNestedOpts, ...overrideRest } = overrideProps.uiOptions ?? {}
    const merged: UIOptions = { ...baseRest, ...overrideRest }
    if (baseNestedOpts || overrideNestedOpts) {
        merged['ui:options'] = { ...(baseNestedOpts ?? {}), ...(overrideNestedOpts ?? {}) }
    }
    if (overrideProps.widget !== undefined) merged['ui:widget'] = overrideProps.widget
    if (overrideProps.label !== undefined) merged['ui:title'] = overrideProps.label
    if (overrideProps.description !== undefined) merged['ui:description'] = overrideProps.description
    if (overrideProps.placeholder !== undefined) merged['ui:placeholder'] = overrideProps.placeholder
    if (overrideProps.readOnly !== undefined) merged['ui:readonly'] = overrideProps.readOnly
    if (overrideProps.disabled !== undefined) merged['ui:disabled'] = overrideProps.disabled
    if (overrideProps.rows !== undefined) {
        const opts = (merged['ui:options'] as Record<string, unknown> | undefined) ?? {}
        merged['ui:options'] = { ...opts, rows: overrideProps.rows }
    }
    return merged
}
