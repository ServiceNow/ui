import type { Tester } from '@servicenow/now-schema-ui-core'
import { hintOf, labelOf } from '@servicenow/now-schema-ui-core'
import type { ReactWidget } from '../widget-types'

export const referenceTester: Tester = (schema) =>
    schema && typeof schema === 'object' && 'x-snc-reference' in schema ? 50 : false

export const referenceWidget: ReactWidget = (ctx) => {
    const refMeta = ((ctx.schema as any)['x-snc-reference'] ?? {}) as {
        table?: string
        displayField?: string
    }
    const shown = ctx.displayValue || (ctx.value as string | undefined) || ''
    const hint = hintOf(ctx)

    return (
        <div className="now-schema-form__field now-schema-form__field--reference" data-field={ctx.name}>
            <label
                className={`now-schema-form__label${ctx.required ? ' now-schema-form__label--required' : ''}`}
            >
                {labelOf(ctx)}
                {ctx.required && (
                    <span className="now-schema-form__required-marker" aria-hidden="true">
                        {' *'}
                    </span>
                )}
            </label>
            <div className="now-schema-form__reference-value">
                <span>{shown || '—'}</span>
                {refMeta.table && (
                    <small className="now-schema-form__reference-target">
                        ref: {refMeta.table}
                        {refMeta.displayField ? `.${refMeta.displayField}` : ''}
                    </small>
                )}
            </div>
            {hint && <small className="now-schema-form__hint">{hint}</small>}
        </div>
    )
}
