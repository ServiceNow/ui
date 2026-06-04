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
import { Theme } from '@radix-ui/themes'
import type { JSONSchema7 } from 'json-schema'
import type { UIOptions } from '@servicenow/now-schema-ui-core'
import { walkSchema, type FieldSpec, type UISchema } from '@servicenow/now-schema-ui-core'
import { FormContext } from './FormContext'
import { NowSchemaField, type NowSchemaFieldProps } from './NowSchemaField'
import { dispatchWidget } from '../registry'
import { useGlideForm } from '../hooks/useGlideForm'
import { useGlideSubmit } from '../hooks/useGlideSubmit'

type SubmitHandler = (data: Record<string, unknown>) => void | Promise<void>

type CommonProps = {
    /** Show only the fields listed in <NowSchemaField> children, in markup order. */
    selective?: boolean
    className?: string
    /** Override the auto-wired submit handler (Glide save in table mode). */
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
    const inner = 'table' in props && typeof props.table === 'string'
        ? <GlideBackedForm {...(props as TableModeProps)} />
        : <SchemaDrivenForm {...(props as SchemaModeProps)} />
    return <Theme>{inner}</Theme>
}

/* ─── table mode wrapper ─── */

function GlideBackedForm(props: TableModeProps) {
    const { table, sysId, onSubmit, selective, className, submitLabel, children } = props
    const { schema, record, error } = useGlideForm(table, sysId)
    const { submit } = useGlideSubmit(table, sysId)
    const [data, setData] = useState<Record<string, unknown>>({})

    // Seed local data once the record arrives; let edits flow through useState.
    useEffect(() => {
        if (record) setData(record.data)
    }, [record])

    if (error) {
        return <p className="now-schema-form__error">Error loading {table}: {error}</p>
    }
    if (!schema || !record) {
        return <p className="now-schema-form__loading">Loading…</p>
    }

    return (
        <SchemaDrivenForm
            schema={schema.schema}
            ui={schema.ui}
            data={data}
            onChange={(next) => setData(next)}
            displayValues={record.displayValues}
            onSubmit={onSubmit ?? submit}
            selective={selective}
            className={className}
            submitLabel={submitLabel}
        >
            {children}
        </SchemaDrivenForm>
    )
}

/* ─── schema-mode renderer ─── */

function SchemaDrivenForm(props: SchemaModeProps) {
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
        () => ({ schema, ui, data: currentData, displayValues, setValue }),
        [schema, ui, currentData, displayValues, setValue]
    )

    // Submit flow.
    const [submitting, setSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState<string | null>(null)
    const handleSubmit = useCallback(
        async (e: FormEvent) => {
            e.preventDefault()
            if (!onSubmit) return
            setSubmitting(true)
            setSubmitError(null)
            try {
                await onSubmit(currentData)
            } catch (err) {
                setSubmitError(err instanceof Error ? err.message : String(err))
            } finally {
                setSubmitting(false)
            }
        },
        [onSubmit, currentData]
    )

    return (
        <FormContext.Provider value={ctxValue}>
            <form
                className={`now-schema-form${className ? ` ${className}` : ''}`}
                onSubmit={handleSubmit}
                noValidate
            >
                {fields.map((field) => (
                    <FieldRenderer
                        key={field.name}
                        field={field}
                        override={overrides.byName[field.name]}
                        value={currentData[field.name]}
                        displayValue={displayValues[field.name]}
                        setValue={setValue}
                    />
                ))}
                {onSubmit && (
                    <div className="now-schema-form__submit-row">
                        <button type="submit" className="now-schema-form__submit" disabled={submitting}>
                            {submitting ? 'Saving…' : submitLabel}
                        </button>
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
