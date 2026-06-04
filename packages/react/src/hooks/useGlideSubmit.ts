/**
 * Returns an `onSubmit` handler that persists the form's data via the Glide
 * record API. Used internally by <NowSchemaForm> in `table` mode; exposed
 * for consumers who want to drive submit manually.
 *
 *     const { submit, status, error } = useGlideSubmit('sys_user', sysId)
 *     <NowSchemaForm schema={...} data={...} onChange={...} onSubmit={submit} />
 *
 * `status` is a small state machine: 'idle' → 'saving' → 'idle' (or 'error').
 */

import { useCallback, useState } from 'react'
import { updateRecord } from '@servicenow/now-schema-ui-glide'

export type SubmitStatus = 'idle' | 'saving' | 'error'

export type UseGlideSubmitResult = {
    submit: (data: Record<string, unknown>) => Promise<void>
    status: SubmitStatus
    error: string | null
}

export function useGlideSubmit(table: string, sysId: string): UseGlideSubmitResult {
    const [status, setStatus] = useState<SubmitStatus>('idle')
    const [error, setError] = useState<string | null>(null)

    const submit = useCallback(
        async (data: Record<string, unknown>) => {
            setStatus('saving')
            setError(null)
            try {
                await updateRecord(table, sysId, data)
                setStatus('idle')
            } catch (e: unknown) {
                setStatus('error')
                setError(e instanceof Error ? e.message : String(e))
                throw e
            }
        },
        [table, sysId]
    )

    return { submit, status, error }
}
