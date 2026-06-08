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
 * Optional `options` mirror the loader's variables — `view`, `query`,
 * `parentTable`, etc. — so consumers can target a specific form view or
 * pass a filter without re-implementing the loader.
 *
 * `form` is `null` while loading. `sysId === null` loads the empty form
 * (no record values).
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
    loadGlideForm,
    type LoadGlideFormOptions,
    type LoadGlideFormResult,
} from '@servicenow/now-schema-ui-core'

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

export function useGlideForm(
    table: string,
    sysId: string | null,
    options?: LoadGlideFormOptions
): UseGlideFormState {
    const [form, setForm] = useState<LoadGlideFormResult | null>(null)
    const [error, setError] = useState<string | null>(null)

    // Stabilize options-by-content so a new object literal from the caller
    // doesn't refire the effect unless the values actually changed.
    const view = options?.view
    const query = options?.query
    const parentTable = options?.parentTable
    const parentRecordSysId = options?.parentRecordSysId
    const expandGlideVars = options?.expandGlideVars
    const skipRelatedListEval = options?.skipRelatedListEval

    const stableOptions = useMemo<LoadGlideFormOptions>(
        () => ({ view, query, parentTable, parentRecordSysId, expandGlideVars, skipRelatedListEval }),
        [view, query, parentTable, parentRecordSysId, expandGlideVars, skipRelatedListEval]
    )

    useEffect(() => {
        let cancelled = false
        setForm(null)
        setError(null)
        loadGlideForm(table, sysId ?? undefined, stableOptions)
            .then((f) => {
                if (!cancelled) setForm(f)
            })
            .catch((e: unknown) => {
                if (!cancelled) setError(e instanceof Error ? e.message : String(e))
            })
        return () => {
            cancelled = true
        }
    }, [table, sysId, stableOptions])

    const reload = useCallback(async () => {
        try {
            const f = await loadGlideForm(table, sysId ?? undefined, stableOptions)
            setForm(f)
            setError(null)
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : String(e))
        }
    }, [table, sysId, stableOptions])

    return { form, error, reload }
}
