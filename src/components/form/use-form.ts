import { useEffect, useMemo, useRef, useState } from 'react'
import type { JsonSchema, UISchemaElement } from '@jsonforms/core'
import { fetchRecord, fetchTableMeta } from '../../api'
import { metaToJsonSchema, metaToUiSchema, recordToData, recordToDisplayValues } from './transform'
import type { GlideTableMeta } from '../../types'
import type { DslConfig } from './dsl'

export interface UseNowSchemaFormResult {
    isLoading: boolean
    error: string | null
    schema: JsonSchema | null
    uischema: UISchemaElement | null
    data: Record<string, unknown>
    setData: (next: Record<string, unknown>) => void
    meta: GlideTableMeta | null
    displayValues: Record<string, string>
    refresh: () => Promise<void>
}

export interface UseNowSchemaFormOptions {
    table: string
    sysId?: string
    view?: string
    /**
     * DSL config from <now-schema-field>/<now-schema-section> children, parsed by the
     * custom element. When present, drives which fields are shown, their
     * order, sectioning, and per-field overrides.
     */
    config?: DslConfig
}

/**
 * Fetches table metadata + (optionally) a record, transforms both to the
 * JSONForms-friendly shape, and exposes a controlled data state.
 *
 * No table-specific knowledge here — works for any arbitrary table.
 */
export function useNowSchemaForm(opts: UseNowSchemaFormOptions): UseNowSchemaFormResult {
    const { table, sysId, view, config } = opts

    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)
    const [meta, setMeta] = useState<GlideTableMeta | null>(null)
    const [data, setData] = useState<Record<string, unknown>>({})
    const [displayValues, setDisplayValues] = useState<Record<string, string>>({})

    const reqRef = useRef(0)

    const load = async () => {
        const reqId = ++reqRef.current
        setIsLoading(true)
        setError(null)
        try {
            const metaPromise = fetchTableMeta(table)
            const recordPromise = sysId ? fetchRecord(table, sysId, view) : Promise.resolve(null)

            const [m, r] = await Promise.all([metaPromise, recordPromise])
            if (reqRef.current !== reqId) return // stale response

            const order = Object.keys(m.columns ?? {})
            setMeta(m)
            setData(recordToData(r, m, order))
            setDisplayValues(recordToDisplayValues(r, order))
        } catch (e) {
            if (reqRef.current !== reqId) return
            setError(e instanceof Error ? e.message : String(e))
        } finally {
            if (reqRef.current === reqId) setIsLoading(false)
        }
    }

    useEffect(() => {
        void load()
    }, [table, sysId, view])

    const { schema, uischema } = useMemo(() => {
        if (!meta) return { schema: null as JsonSchema | null, uischema: null as UISchemaElement | null }
        const { schema, fieldOrder } = metaToJsonSchema(meta, config)
        return { schema, uischema: metaToUiSchema(meta, fieldOrder, config) }
    }, [meta, config])

    // Stash display values on window so the reference renderer can find them
    // without us writing a custom JsonForms provider. Trade-off acknowledged:
    // global mutable state. Acceptable for a prototype.
    useEffect(() => {
        ;(window as any).__nowSchemaFormDisplayValues = displayValues
    }, [displayValues])

    return {
        isLoading,
        error,
        schema,
        uischema,
        data,
        setData,
        meta,
        displayValues,
        refresh: load,
    }
}
