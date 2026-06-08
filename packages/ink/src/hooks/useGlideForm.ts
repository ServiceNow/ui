/**
 * Loads a Glide form (schema + UI layout + record values + display values)
 * for a (table, sysId) pair via the core `loadGlideForm` GraphQL call.
 * Same contract as the React adapter's hook.
 *
 * Note: `loadGlideForm` relies on `sn-http-request`, which only resolves
 * inside a ServiceNow runtime. A plain-Node CLI won't have that backend, so
 * table mode is for Ink UIs hosted on-platform; offline CLIs use schema mode.
 */

import { useCallback, useEffect, useState } from 'react'
import { loadGlideForm, type LoadGlideFormResult } from '@servicenow/now-schema-ui-core'

export type UseGlideFormState = {
    form: LoadGlideFormResult | null
    error: string | null
    /**
     * Re-fetch the record from the server (e.g. after a save) and replace the
     * form in place — keeps the current form visible while it refreshes, so
     * server-recalculated fields (business rules, derived values) show up
     * without blanking the screen.
     */
    reload: () => Promise<void>
}

export function useGlideForm(table: string, sysId: string): UseGlideFormState {
    const [form, setForm] = useState<LoadGlideFormResult | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        setForm(null)
        setError(null)
        loadGlideForm(table, sysId)
            .then((result) => {
                if (!cancelled) setForm(result)
            })
            .catch((e: unknown) => {
                if (!cancelled) setError(e instanceof Error ? e.message : String(e))
            })
        return () => {
            cancelled = true
        }
    }, [table, sysId])

    const reload = useCallback(async () => {
        try {
            const result = await loadGlideForm(table, sysId)
            setForm(result)
            setError(null)
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : String(e))
        }
    }, [table, sysId])

    return { form, error, reload }
}
