/**
 * <NowSchemaForm> — schema-driven React form.
 *
 * Two input shapes, mutually exclusive at the type level:
 *
 *   1. Table mode (Glide-backed) — form fetches schema + record itself and
 *      saves via the Glide record API on submit.
 *
 *        <NowSchemaForm table="sys_user" sysId={sysId} />
 *
 *   2. Schema mode (BYO) — consumer supplies the schema + data, owns
 *      submit wiring.
 *
 *        <NowSchemaForm schema={schema} ui={ui} data={data} onChange={setData} />
 *
 * In schema mode `data` is optional (controlled vs uncontrolled).
 * In either mode children can be `<NowSchemaField>` markers to drive
 * selective rendering or per-field overrides.
 *
 * Submit:
 *   - In table mode, an internal Glide save handler is wired automatically
 *     unless the consumer passes `onSubmit`.
 *   - The form renders a default Save button whenever an `onSubmit` handler
 *     exists. Customize the button text via `submitLabel`.
 */

import {
    Children,
    isValidElement,
    useCallback,
    useEffect,
    useMemo,
    useState,
    type FormEvent,
    type ReactElement,
    type ReactNode,
} from 'react'
import type { JSONSchema7 } from 'json-schema'
import type { UIOptions } from '@servicenow/now-schema-ui-core'
import { walkSchema, type FieldSpec, type UISchema } from '@servicenow/now-schema-ui-core'
import { Button } from './Button'
import { FormContext } from './FormContext'
import { NowSchemaField, type NowSchemaFieldProps } from './NowSchemaField'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'
import { dispatchWidget } from '../registry'
import { useGlideForm } from '../hooks/useGlideForm'
import { useGlideSubmit } from '../hooks/useGlideSubmit'

/**
 * Argument passed to a consumer's `onSubmit`. Behaves like a synthetic
 * event: the form's default save runs AFTER your handler resolves,
 * UNLESS you call `preventDefault()`. Async handlers are awaited first,
 * so the default never races your code.
 *
 * ```tsx
 * // Validate, then let the default save run.
 * onSubmit={async ({ data }) => { await validate(data) }}
 *
 * // Stop the save.
 * onSubmit={({ preventDefault }) => preventDefault()}
 *
 * // Replace the default.
 * onSubmit={({ data, preventDefault }) => { preventDefault(); myApi.save(data) }}
 * ```
 *
 * - Throwing from the handler counts as preventing the default; the
 *   thrown error is surfaced as `submitError` on the form.
 * - `preventDefault()` is idempotent.
 * - In schema mode (BYO) there's no default save, so calling
 *   `preventDefault` has no effect.
 * - To transform `data` before saving, call `preventDefault()` and use
 *   `useGlideSubmit`'s `submit` with the transformed object.
 */
export type SubmitEvent = {
    /** Current form values at the moment the user clicked Save. */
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
    className?: string
    /**
     * Submit handler. Receives `{ data, preventDefault }`. The auto-wired
     * default save (Glide, table mode) runs after this resolves UNLESS the
     * consumer calls `preventDefault()`. Omit this prop to run the default
     * with no intercept.
     */
    onSubmit?: SubmitHandler
    /** Label for the default Save button. Defaults to "Save". */
    submitLabel?: string
    children?: ReactNode
}

type TableModeProps = CommonProps & {
    /** Glide table name. Form fetches schema, UI, and record automatically. */
    table: string
    /** Record sys_id to load. */
    sysId: string
    /**
     * Form view (e.g. `"default"`, `"mobile"`, `"esc"`). Wires through to
     * the GraphQL `view` variable on `nowSchemaUiForm`. Falls back to the
     * platform default when omitted.
     */
    view?: string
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

type FieldOverride = {
    props: NowSchemaFieldProps
}

export function NowSchemaForm(props: NowSchemaFormProps) {
    return 'table' in props && typeof props.table === 'string'
        ? <GlideBackedForm {...(props as TableModeProps)} />
        : <SchemaDrivenForm {...(props as SchemaModeProps)} />
}

/* ─── table mode wrapper ─── */

function GlideBackedForm(props: TableModeProps) {
    const { table, sysId, view, onSubmit, selective, className, submitLabel, children } = props
    const { form, error, reload } = useGlideForm(table, sysId, view ? { view } : undefined)
    const { submit } = useGlideSubmit(table, sysId)
    const [data, setData] = useState<Record<string, unknown>>({})

    // Seed local data once the form arrives; let edits flow through useState.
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
        return <p className="now-schema-form__error">Error loading {table}: {error}</p>
    }
    if (!form) {
        return <p className="now-schema-form__loading">Loading…</p>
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
            selective={selective}
            className={className}
            submitLabel={submitLabel}
            glideTable={table}
            glideSysId={sysId}
        >
            {children}
        </SchemaDrivenForm>
    )
}

/* ─── schema-mode renderer ─── */

/**
 * Internal props the table-mode wrapper threads through:
 *   - `glideTable` / `glideSysId` — context for reference lookups
 *   - `defaultSave` — the auto-wired Glide save. Used directly when the
 *     consumer doesn't provide `onSubmit`; surfaced to a consumer-provided
 *     `onSubmit` via `helpers.save` for the augment pattern.
 */
type SchemaDrivenFormProps = SchemaModeProps & {
    glideTable?: string
    glideSysId?: string
    defaultSave?: (data: Record<string, unknown>) => Promise<void>
}

function SchemaDrivenForm(props: SchemaDrivenFormProps) {
    const {
        schema,
        ui = {},
        data,
        defaultData,
        onChange,
        displayValues = {},
        selective = false,
        className,
        onSubmit,
        submitLabel = 'Save',
        glideTable,
        glideSysId,
        defaultSave,
        children,
    } = props

    const isControlled = data !== undefined
    const [internalData, setInternalData] = useState<Record<string, unknown>>(defaultData ?? {})
    const currentData = isControlled ? data : internalData

    const setValue = useCallback(
        (name: string, value: unknown) => {
            const next = { ...currentData, [name]: value }
            if (!isControlled) setInternalData(next)
            onChange?.(next, { field: name, value })
        },
        [currentData, isControlled, onChange]
    )

    const overrides = useMemo(() => extractOverrides(children), [children])

    const fields = useMemo<FieldSpec[]>(() => {
        if (selective) {
            const props = (schema.properties ?? {}) as Record<string, JSONSchema7>
            const required = new Set(Array.isArray(schema.required) ? schema.required : [])
            const uiFields = ui.fields ?? {}
            return overrides.order
                .map((name): FieldSpec | null => {
                    const prop = props[name]
                    if (!prop) {
                        console.warn(
                            `[now-schema-ui] <NowSchemaField name="${name}"> doesn't match any property on the JSON Schema. Skipping.`
                        )
                        return null
                    }
                    return {
                        name,
                        schema: prop,
                        required: required.has(name),
                        ui: uiFields[name],
                    }
                })
                .filter((f): f is FieldSpec => f !== null)
        }
        return walkSchema(schema, ui)
    }, [schema, ui, selective, overrides])

    const ctxValue = useMemo(
        () => ({ schema, ui, data: currentData, displayValues, setValue, table: glideTable, sysId: glideSysId }),
        [schema, ui, currentData, displayValues, setValue, glideTable, glideSysId]
    )

    // Submit flow — event-style:
    //   1. await consumer onSubmit (if any) with { data, preventDefault }
    //   2. if defaultSave exists and preventDefault wasn't called, run it
    //
    // Render a Save button whenever either a consumer onSubmit or a
    // defaultSave is wired.
    const hasSubmit = !!onSubmit || !!defaultSave
    const [submitting, setSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState<string | null>(null)
    const handleSubmit = useCallback(
        async (e: FormEvent) => {
            e.preventDefault()
            if (!hasSubmit) return
            setSubmitting(true)
            setSubmitError(null)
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
            } catch (err) {
                setSubmitError(err instanceof Error ? err.message : String(err))
            } finally {
                setSubmitting(false)
            }
        },
        [hasSubmit, onSubmit, defaultSave, currentData]
    )

    // Use section layout when:
    //   - not in selective mode (markup is the layout in that case)
    //   - ui.layout.sections is populated (Glide loader does this; BYO can too)
    const sections = !selective && ui.layout?.sections?.length ? ui.layout.sections : null

    // ServiceNow form sections split two ways: the primary section has an
    // empty internal `caption` and renders inline at the top; sections with
    // a caption render below it. A single captioned section renders as a
    // named fieldset; two or more become a tab group (matching the platform
    // form layout).
    const primarySections = useMemo(
        () => (sections ? sections.filter((s) => !s.caption?.trim()) : []),
        [sections]
    )
    const tabSections = useMemo(
        () => (sections ? sections.filter((s) => s.caption?.trim()) : []),
        [sections]
    )

    const renderField = (name: string) => {
        const props = (schema.properties ?? {}) as Record<string, JSONSchema7>
        const prop = props[name]
        if (!prop) {
            console.warn(
                `[now-schema-ui] Section layout references "${name}" but it's not in the schema. Skipping.`
            )
            return null
        }
        const required = Array.isArray(schema.required) ? schema.required.includes(name) : false
        const field: FieldSpec = { name, schema: prop, required, ui: ui.fields?.[name] }
        return (
            <FieldRenderer
                key={name}
                field={field}
                override={overrides.byName[name]}
                value={currentData[name]}
                displayValue={displayValues[name]}
                setValue={setValue}
            />
        )
    }

    const renderSectionRows = (section: (typeof primarySections)[number]) => (
        <div className="now-schema-form__section-rows">
            {section.rows.map((row, rIdx) => (
                <div
                    key={rIdx}
                    className="now-schema-form__row"
                    style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }}
                >
                    {row.map((cell, cIdx) => (
                        <div key={cIdx} className="now-schema-form__cell">
                            {cell.fields.map(renderField)}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    )

    // Stable Radix tab value per section (sysId, falling back to caption).
    const tabValue = (section: (typeof tabSections)[number], idx: number) =>
        section.sysId || section.caption || String(idx)

    return (
        <FormContext.Provider value={ctxValue}>
            <form
                className={`now-schema-form${className ? ` ${className}` : ''}`}
                onSubmit={handleSubmit}
                noValidate
            >
                {sections ? (
                    <>
                        {primarySections.map((section, sIdx) => (
                            <fieldset
                                key={section.sysId || sIdx}
                                className="now-schema-form__section"
                            >
                                {renderSectionRows(section)}
                            </fieldset>
                        ))}
                        {tabSections.length === 1 && (
                            <fieldset
                                key={tabSections[0].sysId || 'section-1'}
                                className="now-schema-form__section"
                            >
                                <legend className="now-schema-form__section-caption">
                                    {tabSections[0].captionDisplay}
                                </legend>
                                {renderSectionRows(tabSections[0])}
                            </fieldset>
                        )}
                        {tabSections.length > 1 && (
                            <Tabs defaultValue={tabValue(tabSections[0], 0)}>
                                <TabsList>
                                    {tabSections.map((section, tIdx) => (
                                        <TabsTrigger
                                            key={section.sysId || tIdx}
                                            value={tabValue(section, tIdx)}
                                        >
                                            {section.captionDisplay}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                                {tabSections.map((section, tIdx) => (
                                    <TabsContent
                                        key={section.sysId || tIdx}
                                        value={tabValue(section, tIdx)}
                                    >
                                        {renderSectionRows(section)}
                                    </TabsContent>
                                ))}
                            </Tabs>
                        )}
                    </>
                ) : (
                    fields.map((field) => (
                        <FieldRenderer
                            key={field.name}
                            field={field}
                            override={overrides.byName[field.name]}
                            value={currentData[field.name]}
                            displayValue={displayValues[field.name]}
                            setValue={setValue}
                        />
                    ))
                )}
                {hasSubmit && (
                    <div className="now-schema-form__submit-row">
                        <Button type="submit" disabled={submitting}>
                            {submitting ? 'Saving…' : submitLabel}
                        </Button>
                        {submitError && (
                            <span className="now-schema-form__submit-error">{submitError}</span>
                        )}
                    </div>
                )}
            </form>
        </FormContext.Provider>
    )
}

function FieldRenderer({
    field,
    override,
    value,
    displayValue,
    setValue,
}: {
    field: FieldSpec
    override: FieldOverride | undefined
    value: unknown
    displayValue: string | undefined
    setValue: (name: string, value: unknown) => void
}) {
    const ctx = {
        name: field.name,
        schema: field.schema,
        ui: mergeUi(field.ui, override?.props),
        value,
        setValue: (next: unknown) => setValue(field.name, next),
        displayValue,
        required: field.required,
    }

    if (override?.props.render) {
        return <>{override.props.render(ctx)}</>
    }

    const widget = dispatchWidget(ctx.schema, ctx.ui)
    return <>{widget(ctx)}</>
}

/* ─── helpers ─── */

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
        if (!props.name) {
            console.warn('[now-schema-ui] <NowSchemaField> needs a "name" prop. Ignoring.')
            return
        }
        if (props.name in byName) {
            console.warn(
                `[now-schema-ui] Duplicate <NowSchemaField name="${props.name}">. Keeping the first.`
            )
            return
        }
        order.push(props.name)
        byName[props.name] = { props }
    })
    return { order, byName }
}

/**
 * Merge resolved UI options for a single field.
 *
 * Lower → higher precedence:
 *   (a) UI Schema `ui.fields[name]`
 *   (b) `uiOptions` prop on <NowSchemaField>
 *   (c) typed props on <NowSchemaField> (widget / label / placeholder / ...)
 */
function mergeUi(baseUi: UIOptions | undefined, overrideProps: NowSchemaFieldProps | undefined): UIOptions | undefined {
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
