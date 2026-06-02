import React, { useEffect, useRef } from 'react'
import 'now-schema-ui'
import 'now-schema-ui/style.css'

/**
 * Variant 4 — bring-your-own schema.
 *
 * Does NOT call the Glide loader. Hand-rolls a small JSON Schema + UI Schema
 * + data object and passes them directly. Demonstrates that <now-schema-form>
 * is table-agnostic — it'll render any JSON Schema, not just Glide-derived
 * ones. This is the path an agent would use to compose forms from scratch.
 */
const schema = {
    type: 'object',
    properties: {
        title: { type: 'string', title: 'Title', maxLength: 80 },
        body: { type: 'string', title: 'Body' },
        priority: {
            type: 'string',
            title: 'Priority',
            oneOf: [
                { const: 'low', title: 'Low' },
                { const: 'med', title: 'Medium' },
                { const: 'high', title: 'High' },
            ],
        },
        published: { type: 'boolean', title: 'Published' },
        due_date: { type: 'string', format: 'date', title: 'Due date' },
    },
    required: ['title'],
}

const ui = {
    fields: {
        body: { 'ui:widget': 'textarea', 'ui:options': { rows: 4 } },
        priority: { 'ui:widget': 'radio' },
    },
}

export default function ByoSchema(_props: { sysId: string }) {
    const formRef = useRef<HTMLElement | null>(null)

    useEffect(() => {
        const el = formRef.current as any
        if (!el) return
        el.schema = schema
        el.ui = ui
        el.data = { title: 'Hello, world', priority: 'med', published: true }
    }, [])

    return <now-schema-form ref={formRef as any} />
}
