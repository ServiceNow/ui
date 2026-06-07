/**
 * Reference field — ServiceNow-style typeahead.
 *
 * In table mode the widget reads the parent table + record sys_id from the
 * form context and runs a server-side `referenceDataRetriever` lookup as the
 * user types (honoring a leading `*` for "contains"). Picking a result stores
 * the record sys_id and shows its display value. In schema mode (no Glide
 * backing) or when read-only, it degrades to a static display of the value.
 *
 * The interaction lives in the shared <Typeahead> primitive; this widget just
 * wires it to the reference lookup and the field's value.
 */

import { useEffect, useState } from 'react'
import type { Tester } from '@servicenow/now-schema-ui-core'
import {
    getReferenceSelection,
    isDisabled,
    isReadOnly,
    placeholderOf,
    type ReferenceOption,
} from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import { Input } from '../components/Input'
import { Typeahead } from '../components/Typeahead'
import { useFormContext } from '../components/FormContext'
import { useReferenceLookup } from '../hooks/useReferenceLookup'
import type { ReactWidget } from '../widget-types'

export const referenceTester: Tester = (schema) =>
    schema && typeof schema === 'object' && 'x-snc-reference' in schema ? 50 : false

export const referenceWidget: ReactWidget = (ctx) => <ReferenceField ctx={ctx} />

function ReferenceField({ ctx }: { ctx: Parameters<ReactWidget>[0] }) {
    const { table, sysId, data } = useFormContext()
    const initial = getReferenceSelection(ctx.value, ctx.displayValue)

    // The chosen record's value + display label, tracked locally so picking a
    // new record updates the shown text immediately. `ctx.displayValue` only
    // carries the server's initial labels and isn't refreshed on selection, so
    // we sync from it only on an *external* value change (or to adopt a
    // late-arriving server label for the value we already hold).
    const [display, setDisplay] = useState<{ value: string; label: string }>(
        initial ?? { value: '', label: '' }
    )
    useEffect(() => {
        const value = ctx.value == null ? '' : String(ctx.value)
        setDisplay((prev) => {
            if (value !== prev.value) return { value, label: ctx.displayValue || value }
            // Same value: adopt a server label if we only had the raw sys_id.
            if (ctx.displayValue && prev.label === prev.value && ctx.displayValue !== prev.label) {
                return { value, label: ctx.displayValue }
            }
            return prev
        })
    }, [ctx.value, ctx.displayValue])

    const readOnly = isReadOnly(ctx) || isDisabled(ctx)

    const { setSearch, options, loading, error } = useReferenceLookup({
        table,
        field: ctx.name,
        sysId,
        schema: ctx.schema,
        // Live form values so the server evaluates this field's reference
        // qualifier against unsaved edits (e.g. a just-picked company filtering
        // the department list), not only the saved record.
        formData: data,
    })

    // No Glide backing (schema mode) or read-only: static, non-interactive display.
    if (!table || readOnly) {
        return (
            <FieldWrapper ctx={ctx} modifier="reference">
                <Input value={display.label} readOnly disabled aria-label={ctx.name} />
            </FieldWrapper>
        )
    }

    return (
        <FieldWrapper ctx={ctx} modifier="reference">
            <Typeahead<ReferenceOption>
                valueLabel={display.label}
                selectedValue={display.value}
                options={options}
                onSearch={setSearch}
                onSelect={(opt) => {
                    setDisplay({ value: opt.value, label: opt.label })
                    ctx.setValue(opt.value)
                }}
                onClear={() => {
                    setDisplay({ value: '', label: '' })
                    ctx.setValue('')
                }}
                loading={loading}
                error={error}
                placeholder={placeholderOf(ctx)}
                name={ctx.name}
                aria-label={ctx.name}
            />
        </FieldWrapper>
    )
}
