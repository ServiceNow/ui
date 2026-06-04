/**
 * Loads schema + record for a (table, sysId) pair via the Glide loaders
 * and exposes them as React state.
 *
 * Used internally by <NowSchemaForm> when the `table` prop is given. Also
 * exported so consumers can drive things manually — useful when they need
 * to transform the schema before passing it on.
 *
 *     const { schema, record, error } = useGlideForm('sys_user', sysId)
 *     const filtered = useMemo(() => trimFields(schema), [schema])
 *     <NowSchemaForm schema={filtered} ... />
 *
 * Returns `null` for schema/record while loading. Schema loads once per
 * `table`; record reloads on `sysId` change and reuses the cached `meta`
 * to avoid a second metadata round-trip.
 */

import { useEffect, useState } from 'react'
import {
    loadGlideRecord,
    loadGlideSchema,
    type LoadRecordResult,
    type LoadSchemaResult,
} from '@servicenow/now-schema-ui-glide'

export type UseGlideFormState = {
    schema: LoadSchemaResult | null
    record: LoadRecordResult | null
    error: string | null
}

export function useGlideForm(table: string, sysId: string | null): UseGlideFormState {
    const [schema, setSchema] = useState<LoadSchemaResult | null>(null)
    const [record, setRecord] = useState<LoadRecordResult | null>(null)
    const [error, setError] = useState<string | null>(null)

    // Load schema once per table.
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

    // Load record on sysId change. Skips while schema is still loading so we
    // can pass the cached `meta` and avoid a redundant /api/now/ui/meta call.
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
