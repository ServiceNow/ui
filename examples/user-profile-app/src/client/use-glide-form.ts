/**
 * Loads schema + record for a table/sysId pair via the now-schema-ui/glide
 * loader and exposes them as React state. The variants stay tiny because
 * the loading boilerplate lives here.
 *
 * Returns `null` for `schema`/`data` while loading. If no sysId is passed,
 * just loads the schema (useful for "show me the shape" previews).
 */

import { useEffect, useState } from 'react'
import {
    loadGlideRecord,
    loadGlideSchema,
    type LoadRecordResult,
    type LoadSchemaResult,
} from 'now-schema-ui/glide'

export type UseGlideFormState = {
    schema: LoadSchemaResult | null
    record: LoadRecordResult | null
    error: string | null
}

export function useGlideForm(table: string, sysId: string | null): UseGlideFormState {
    const [schema, setSchema] = useState<LoadSchemaResult | null>(null)
    const [record, setRecord] = useState<LoadRecordResult | null>(null)
    const [error, setError] = useState<string | null>(null)

    // Load the schema once per table.
    useEffect(() => {
        let cancelled = false
        setSchema(null)
        setError(null)
        loadGlideSchema(table)
            .then((s) => {
                if (!cancelled) setSchema(s)
            })
            .catch((e: unknown) => {
                if (!cancelled) setError(e instanceof Error ? e.message : String(e))
            })
        return () => {
            cancelled = true
        }
    }, [table])

    // Load the record whenever sysId changes (and we have a schema's meta).
    useEffect(() => {
        if (!sysId || !schema) {
            setRecord(null)
            return
        }
        let cancelled = false
        loadGlideRecord(table, sysId, { meta: schema.meta })
            .then((r) => {
                if (!cancelled) setRecord(r)
            })
            .catch((e: unknown) => {
                if (!cancelled) setError(e instanceof Error ? e.message : String(e))
            })
        return () => {
            cancelled = true
        }
    }, [table, sysId, schema])

    return { schema, record, error }
}
