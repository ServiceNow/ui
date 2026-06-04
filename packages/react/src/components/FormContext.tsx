/**
 * Read-only context exposing the form's current state to descendants. v1
 * doesn't expose this publicly (NowSchemaForm + NowSchemaField are the API);
 * it exists to keep the internal wiring tidy.
 */

import { createContext, useContext } from 'react'
import type { JSONSchema7 } from 'json-schema'
import type { UISchema } from '@servicenow/now-schema-ui-core'

export type FormContextValue = {
    schema: JSONSchema7
    ui: UISchema
    data: Record<string, unknown>
    displayValues: Record<string, string>
    setValue: (name: string, value: unknown) => void
}

export const FormContext = createContext<FormContextValue | null>(null)

export function useFormContext(): FormContextValue {
    const ctx = useContext(FormContext)
    if (!ctx) {
        throw new Error(
            '[now-schema-ui] useFormContext must be used inside <NowSchemaForm>.'
        )
    }
    return ctx
}
