import { useId } from 'react'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { hintOf, isDisabled, isReadOnly, labelOf } from '@servicenow/now-schema-ui-core'
import { extraHtmlAttrs } from '../components/FieldWrapper'
import type { ReactWidget } from '../widget-types'

export const booleanTester: Tester = (schema) =>
    schema?.type === 'boolean' ? 5 : false

export const booleanWidget: ReactWidget = (ctx) => {
    return <BooleanWidget ctx={ctx} />
}

function BooleanWidget({ ctx }: { ctx: Parameters<ReactWidget>[0] }) {
    const id = useId()
    const hint = hintOf(ctx)
    const checked = ctx.value === true || ctx.value === 'true'
    const { extraClass, attrs } = extraHtmlAttrs(ctx.ui)
    const wrapperClass = `now-schema-form__field now-schema-form__field--boolean${extraClass ? ` ${extraClass}` : ''}`
    return (
        <div className={wrapperClass} data-field={ctx.name} {...(attrs as Record<string, string | number | boolean | undefined>)}>
            <input
                type="checkbox"
                name={ctx.name}
                id={id}
                className="now-schema-form__checkbox"
                checked={checked}
                onChange={(e) => ctx.setValue(e.target.checked)}
                required={ctx.required || undefined}
                disabled={isReadOnly(ctx) || isDisabled(ctx) || undefined}
            />
            <label htmlFor={id} className="now-schema-form__label now-schema-form__label--inline">
                {labelOf(ctx)}
            </label>
            {hint && <small className="now-schema-form__hint">{hint}</small>}
        </div>
    )
}
