/**
 * Loads schema + record + layout for a (table, sysId) pair via the
 * `loadGlideForm` core loader and exposes them as React state.
 *
 * Used internally by <NowSchemaForm> when the `table` prop is given.
 * Also exported so consumers can drive things manually — useful when they
 * need to transform the schema before passing it on.
 *
 *     const { form, error } = useGlideForm('sys_user', sysId)
 *     const filtered = useMemo(() => trimFields(form?.schema), [form])
 *     <NowSchemaForm schema={filtered} ... />
 *
 * `form` is `null` while loading. `sysId === null` loads the empty form
 * (no record values).
 */

import { useEffect, useState } from 'react'
import { loadGlideForm, type LoadGlideFormResult } from '@servicenow/now-schema-ui-core'

export type UseGlideFormState = {
    form: LoadGlideFormResult | null
    error: string | null
}

export function useGlideForm(table: string, sysId: string | null): UseGlideFormState {
    const [form, setForm] = useState<LoadGlideFormResult | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        setForm(null)
        setError(null)
        loadGlideForm(table, sysId ?? undefined)
            .then((f) => {
                if (!cancelled) setForm(f)
            })
            .catch((e: unknown) => {
                if (!cancelled) setError(e instanceof Error ? e.message : String(e))
            })
        return () => {
            cancelled = true
        }
    }, [table, sysId])

    return { form, error }
}
