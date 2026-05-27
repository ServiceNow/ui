import React from 'react'
import { JsonForms } from '@jsonforms/react'
import { useNowSchemaForm } from './use-form'
import { renderers, cells } from './renderers'
import { updateRecord } from '../../api'
import type { DslConfig } from './dsl'
import './Form.css'

export interface FormProps {
    /** Glide table name to load (any table). */
    table: string
    /**
     * sys_id of the record to load. If omitted, the form renders the schema
     * with empty data and no Save button — a preview of the table's shape.
     * A full create-new flow (defaults from sys_dictionary, POST on save) is
     * planned but not yet implemented.
     */
    sysId?: string
    /** Optional Glide view name. Forwarded to /api/now/ui/glideRecord. */
    view?: string
    /** Parsed <now-schema-field>/<now-schema-section> DSL from the host's children. */
    config?: DslConfig
    /** Called with the current data on every JSONForms change. */
    onChange?: (data: Record<string, unknown>) => void
    /** Called when the Save button is clicked, after a successful PUT. */
    onSaved?: (result: unknown) => void
}

/**
 * Internal React implementation of the form. Mounted by the <now-schema-form>
 * custom element in element.ts. Not part of the public API.
 *
 * Driven by two glide-ng REST calls:
 *   GET /api/now/ui/meta/{table}          (MetadataService)
 *   GET /api/now/ui/glideRecord/{table}/{sysId}?sysparm_display_value=all
 *
 * No per-table code anywhere.
 */
export default function Form(props: FormProps) {
    const { table, sysId, view, config, onChange, onSaved } = props

    const form = useNowSchemaForm({ table, sysId, view, config })
    const [saving, setSaving] = React.useState(false)
    const [saveError, setSaveError] = React.useState<string | null>(null)

    if (form.isLoading) {
        return <div className="now-schema-form now-schema-form--loading">Loading form for {table}…</div>
    }
    if (form.error) {
        return (
            <div className="now-schema-form now-schema-form--error">
                <strong>Error loading form for {table}:</strong> {form.error}
            </div>
        )
    }
    if (!form.schema || !form.uischema) {
        return <div className="now-schema-form now-schema-form--empty">No schema available for {table}.</div>
    }

    const handleSave = async () => {
        if (!sysId) return
        setSaving(true)
        setSaveError(null)
        try {
            const result = await updateRecord(table, sysId, form.data)
            onSaved?.(result)
        } catch (e) {
            setSaveError(e instanceof Error ? e.message : String(e))
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="now-schema-form">
            <div className="now-schema-form__header">
                <h2 className="now-schema-form__title">{table}</h2>
                {sysId ? <code className="now-schema-form__sys-id">{sysId}</code> : null}
            </div>

            <JsonForms
                schema={form.schema}
                uischema={form.uischema}
                data={form.data}
                renderers={renderers}
                cells={cells}
                onChange={({ data }) => {
                    form.setData(data)
                    onChange?.(data)
                }}
            />

            {sysId ? (
                <div className="now-schema-form__actions">
                    <button
                        type="button"
                        className="now-schema-form__save"
                        onClick={handleSave}
                        disabled={saving}
                    >
                        {saving ? 'Saving…' : 'Save'}
                    </button>
                    {saveError ? <span className="now-schema-form__error">{saveError}</span> : null}
                </div>
            ) : null}
        </div>
    )
}
