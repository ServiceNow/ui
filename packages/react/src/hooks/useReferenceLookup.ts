/**
 * Debounced reference-field typeahead. Wraps the core `lookupReferences`
 * call with search state, debouncing, in-flight cancellation, and loading /
 * error flags.
 *
 *     const { search, setSearch, options, loading } =
 *         useReferenceLookup({ table, field: ctx.name, sysId, schema: ctx.schema })
 *
 * The typed `search` is forwarded to the server verbatim, so ServiceNow's
 * wildcard semantics apply — a leading `*` (e.g. `*abel`) is a "contains"
 * search. When `table` is absent (schema mode, no Glide backing) the hook
 * stays idle and returns no options.
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import type { JSONSchema7 } from 'json-schema'
import {
    getReferenceQueryParams,
    lookupReferences,
    serializeReferenceChanges,
    type ReferenceOption,
} from '@servicenow/now-schema-ui-core'

export type UseReferenceLookupOptions = {
    /** Parent record table. When absent, the hook is inert. */
    table?: string
    /** Reference field name on that table. */
    field: string
    /** Parent record sys_id, for reference-qualifier context. */
    sysId?: string
    /** Field JSON Schema — source of target table + query params. */
    schema: JSONSchema7
    /**
     * The form's live field values. Sent to the server as `serializedChanges`
     * so the field's reference qualifier is evaluated against unsaved edits —
     * e.g. a department lookup reflects a company picked moments ago, without
     * saving the record first.
     */
    formData?: Record<string, unknown>
    /** Debounce window in ms. Defaults to 250. */
    debounceMs?: number
    /** Max rows to fetch. Defaults to 25. */
    limit?: number
}

export type UseReferenceLookupResult = {
    search: string
    setSearch: (value: string) => void
    options: ReferenceOption[]
    loading: boolean
    error: string | null
}

export function useReferenceLookup({
    table,
    field,
    sysId,
    schema,
    formData,
    debounceMs = 250,
    limit,
}: UseReferenceLookupOptions): UseReferenceLookupResult {
    const [search, setSearch] = useState('')
    const [options, setOptions] = useState<ReferenceOption[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const params = useMemo(() => getReferenceQueryParams(schema), [schema])
    // Serialize the live form values once per change; a stable string also lets
    // it drive the effect's deps so editing a dependency refetches matches.
    const serializedChanges = useMemo(() => serializeReferenceChanges(formData), [formData])
    // Bumped on every request so a slow earlier response can't overwrite a
    // newer one (last-write-wins by request id).
    const reqId = useRef(0)

    useEffect(() => {
        const chars = search.trim()
        if (!table || chars === '') {
            setOptions([])
            setLoading(false)
            setError(null)
            return
        }

        const id = ++reqId.current
        setLoading(true)
        const timer = setTimeout(() => {
            lookupReferences({ table, field, sysId, chars, limit, params, serializedChanges })
                .then((opts) => {
                    if (id !== reqId.current) return
                    setOptions(opts)
                    setError(null)
                })
                .catch((e: unknown) => {
                    if (id !== reqId.current) return
                    setOptions([])
                    setError(e instanceof Error ? e.message : String(e))
                })
                .finally(() => {
                    if (id === reqId.current) setLoading(false)
                })
        }, debounceMs)

        return () => clearTimeout(timer)
    }, [search, table, field, sysId, limit, params, serializedChanges, debounceMs])

    return { search, setSearch, options, loading, error }
}
