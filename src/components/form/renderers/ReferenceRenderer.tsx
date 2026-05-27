import React from 'react'
import {
    rankWith,
    type RankedTester,
    type ControlProps,
    isControl,
    and,
    schemaMatches,
} from '@jsonforms/core'
import { withJsonFormsControlProps } from '@jsonforms/react'

/**
 * Read-only renderer for reference fields.
 *
 * JSONForms doesn't natively know about Glide reference fields, so we mark them
 * in the JSON Schema with x-snc-reference (see transform.ts) and key off that here.
 *
 * Prototype scope: display only. A real implementation would show a typeahead
 * backed by a reference-search endpoint.
 */
const ReferenceRenderer = (props: ControlProps & { displayValues?: Record<string, string> }) => {
    const { data, label, path, schema } = props
    const refMeta = (schema as any)?.['x-snc-reference'] ?? {}
    const displayValues = (props as any).displayValues ?? (window as any).__nowSchemaFormDisplayValues ?? {}
    const fieldName = path?.split('.').pop() ?? ''
    const displayValue = displayValues[fieldName] ?? data ?? ''

    return (
        <div className="now-schema-form__field now-schema-form__field--reference">
            <label className="now-schema-form__label">{label}</label>
            <div className="now-schema-form__reference-value">
                <span>{displayValue || '—'}</span>
                {refMeta.table ? (
                    <span className="now-schema-form__reference-target">
                        ref: {refMeta.table}
                        {refMeta.displayField ? `.${refMeta.displayField}` : ''}
                    </span>
                ) : null}
            </div>
        </div>
    )
}

/**
 * Tester: fire only for properties carrying x-snc-reference.
 */
export const referenceTester: RankedTester = rankWith(
    10,
    and(
        isControl,
        schemaMatches((s) => !!s && (s as any)['x-snc-reference'] !== undefined)
    )
)

export default withJsonFormsControlProps(ReferenceRenderer as any)
