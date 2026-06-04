import type { Tester } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { ReactWidget } from '../widget-types'

export const referenceTester: Tester = (schema) =>
    schema && typeof schema === 'object' && 'x-snc-reference' in schema ? 50 : false

export const referenceWidget: ReactWidget = (ctx) => {
    const refMeta = ((ctx.schema as any)['x-snc-reference'] ?? {}) as {
        table?: string
        displayField?: string
    }
    const shown = ctx.displayValue || (ctx.value as string | undefined) || ''

    return (
        <FieldWrapper ctx={ctx} modifier="reference">
            <div className="now-schema-form__reference-value">
                <span>{shown || '—'}</span>
                {refMeta.table && (
                    <small className="now-schema-form__reference-target">
                        ref: {refMeta.table}
                        {refMeta.displayField ? `.${refMeta.displayField}` : ''}
                    </small>
                )}
            </div>
        </FieldWrapper>
    )
}
