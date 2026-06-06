/**
 * Loads a page of records for a Glide table via the `loadGlideList` core
 * loader (REST Table API) and exposes them as React state.
 *
 * Used internally by <NowList> when the `table` prop is given. Also
 * exported so consumers can drive the fetch themselves and render their
 * own list.
 *
 *     const { records, total, loading, error } = useGlideList('incident', {
 *         fields: ['number', 'short_description', 'state'],
 *         query: 'active=true',
 *         orderBy: 'number',
 *         orderDir: 'desc',
 *         limit: 50,
 *         offset: 0,
 *     })
 *
 * On a refetch (paging / sorting / query change) the previous `records`
 * are kept and `loading` flips true, so the list doesn't blank out between
 * pages. `records` is `null` only until the first response arrives. Options
 * are compared by value, so an inline object won't re-fetch every render.
 */

import { useEffect, useState } from 'react'
import { loadGlideList, type ListRecord, type LoadGlideListOptions } from '@servicenow/now-schema-ui-core'

export type UseGlideListState = {
    records: ListRecord[] | null
    total: number | undefined
    loading: boolean
    error: string | null
}

export function useGlideList(table: string, options: LoadGlideListOptions = {}): UseGlideListState {
    const [records, setRecords] = useState<ListRecord[] | null>(null)
    const [total, setTotal] = useState<number | undefined>(undefined)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Compare options by value so callers can pass an inline object literal
    // without triggering a fetch on every render.
    const optionsKey = JSON.stringify(options)

    useEffect(() => {
        let cancelled = false
        // Keep the current rows visible while the next page/sort loads.
        setLoading(true)
        setError(null)
        loadGlideList(table, JSON.parse(optionsKey) as LoadGlideListOptions)
            .then((result) => {
                if (cancelled) return
                setRecords(result.records)
                setTotal(result.total)
                setLoading(false)
            })
            .catch((e: unknown) => {
                if (cancelled) return
                setError(e instanceof Error ? e.message : String(e))
                setLoading(false)
            })
        return () => {
            cancelled = true
        }
    }, [table, optionsKey])

    return { records, total, loading, error }
}
