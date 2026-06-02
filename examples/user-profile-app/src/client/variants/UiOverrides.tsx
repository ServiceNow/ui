import React, { useEffect, useMemo, useRef } from 'react'
import 'now-schema-ui'
import 'now-schema-ui/style.css'
import { useGlideForm } from '../use-glide-form'

/**
 * Variant 3 — UI Schema overrides.
 *
 * Keeps the loader's schema as-is but layers extra UI hints on top:
 *   - `user_name`           → ui:placeholder
 *   - `notification`         → ui:widget = 'radio'      (if present)
 *   - `email`               → ui:description (custom hint)
 *
 * Demonstrates how an agent can change widget choice or copy without
 * touching the underlying JSON Schema. The Glide-derived UI Schema is
 * deep-merged with the consumer's overrides.
 */
const UI_OVERRIDES = {
    fields: {
        user_name: { 'ui:placeholder': 'e.g. admin' },
        email: { 'ui:description': 'Where we send notifications' },
        notification: { 'ui:widget': 'radio' as const },
    },
}

export default function UiOverrides({ sysId }: { sysId: string }) {
    const { schema: schemaPair, record, error } = useGlideForm('sys_user', sysId)
    const formRef = useRef<HTMLElement | null>(null)

    const mergedUi = useMemo(() => {
        if (!schemaPair) return null
        const baseFields = schemaPair.ui.fields ?? {}
        const merged: Record<string, Record<string, unknown>> = { ...baseFields }
        for (const [name, ui] of Object.entries(UI_OVERRIDES.fields)) {
            merged[name] = { ...(baseFields[name] ?? {}), ...ui }
        }
        return { ...schemaPair.ui, fields: merged }
    }, [schemaPair])

    useEffect(() => {
        const el = formRef.current as any
        if (!el || !schemaPair) return
        el.schema = schemaPair.schema
        el.ui = mergedUi
        el.data = record?.data ?? {}
        el.displayValues = record?.displayValues ?? {}
    }, [schemaPair, mergedUi, record])

    if (error) return <p className="error">Error: {error}</p>
    if (!schemaPair) return <p>Loading schema…</p>
    if (!record) return <p>Loading record…</p>

    return <now-schema-form ref={formRef as any} />
}
