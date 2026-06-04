import type { Tester } from '@servicenow/now-schema-ui-core'
import { hasOptions, hintOf, isDisabled, isReadOnly, labelOf, optionsOf } from '@servicenow/now-schema-ui-core'
import type { ReactWidget } from '../widget-types'

export const radioTester: Tester = (schema, ui) => {
    if (!hasOptions(schema)) return false
    return ui?.['ui:widget'] === 'radio' ? 20 : false
}

export const radioWidget: ReactWidget = (ctx) => {
    const hint = hintOf(ctx)
    const currentValue = ctx.value == null ? '' : String(ctx.value)
    const options = optionsOf(ctx.schema)
    const disabled = isReadOnly(ctx) || isDisabled(ctx)

    return (
        <fieldset className="now-schema-form__field now-schema-form__field--radio" data-field={ctx.name}>
            <legend
                className={`now-schema-form__label${ctx.required ? ' now-schema-form__label--required' : ''}`}
            >
                {labelOf(ctx)}
                {ctx.required && (
                    <span className="now-schema-form__required-marker" aria-hidden="true">
                        {' *'}
                    </span>
                )}
            </legend>
            <div className="now-schema-form__radio-group" role="radiogroup">
                {options.map((opt) => (
                    <label key={opt.value} className="now-schema-form__radio-option">
                        <input
                            type="radio"
                            name={ctx.name}
                            value={opt.value}
                            className="now-schema-form__radio"
                            checked={opt.value === currentValue}
                            onChange={() => ctx.setValue(opt.value)}
                            required={ctx.required || undefined}
                            disabled={disabled || undefined}
                        />
                        <span>{opt.label}</span>
                    </label>
                ))}
            </div>
            {hint && <small className="now-schema-form__hint">{hint}</small>}
        </fieldset>
    )
}
