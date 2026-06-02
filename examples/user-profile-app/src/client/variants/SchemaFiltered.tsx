import React, { useEffect, useMemo, useRef } from 'react'
import 'now-schema-ui'
import 'now-schema-ui/style.css'
import { useGlideForm } from '../use-glide-form'

/**
 * Variant 2 — schema-filtered.
 *
 * Calls the Glide loader, then EDITS the JSON Schema before rendering:
 * keeps only a handful of properties (and shortens the `required` list to
 * match). This is the canonical "agent edits the schema to curate fields"
 * pattern.
 */
const KEEP = ['user_name', 'first_name', 'last_name', 'email', 'title', 'department']

export default function SchemaFiltered({ sysId }: { sysId: string }) {
    const { schema: schemaPair, record, error } = useGlideForm('sys_user', sysId)
    const formRef = useRef<HTMLElement | null>(null)

    const customized = useMemo(() => {
        if (!schemaPair) return null
        const props = (schemaPair.schema.properties ?? {}) as Record<string, unknown>
        const filteredProps: Record<string, unknown> = {}
        for (const name of KEEP) {
            if (name in props) filteredProps[name] = props[name]
        }
        const required = Array.isArray(schemaPair.schema.required)
            ? schemaPair.schema.required.filter((n) => KEEP.includes(n as string))
            : undefined
        return {
            schema: { ...schemaPair.schema, properties: filteredProps, ...(required ? { required } : {}) },
            ui: schemaPair.ui,
        }
    }, [schemaPair])

    useEffect(() => {
        const el = formRef.current as any
        if (!el || !customized) return
        el.schema = customized.schema
        el.ui = customized.ui
        el.data = record?.data ?? {}
        el.displayValues = record?.displayValues ?? {}
    }, [customized, record])

    if (error) return <p className="error">Error: {error}</p>
    if (!schemaPair) return <p>Loading schema…</p>
    if (!record) return <p>Loading record…</p>

    return <now-schema-form ref={formRef as any} />
}
