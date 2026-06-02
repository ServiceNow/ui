import React, { useRef, useEffect } from 'react'
import 'now-schema-ui'             // registers <now-schema-form>
import 'now-schema-ui/style.css'
import { useGlideForm } from '../use-glide-form'

/**
 * Variant 1 — default.
 *
 * Calls the Glide loader for the table's schema + record and passes them
 * straight into <now-schema-form> with no edits. The form renders every
 * non-system column.
 */
export default function Default({ sysId }: { sysId: string }) {
    const { schema, record, error } = useGlideForm('sys_user', sysId)
    const formRef = useRef<HTMLElement | null>(null)

    useEffect(() => {
        const el = formRef.current as any
        if (!el || !schema) return
        el.schema = schema.schema
        el.ui = schema.ui
        el.data = record?.data ?? {}
        el.displayValues = record?.displayValues ?? {}
    }, [schema, record])

    if (error) return <p className="error">Error: {error}</p>
    if (!schema) return <p>Loading schema…</p>
    if (!record) return <p>Loading record…</p>

    return <now-schema-form ref={formRef as any} />
}
