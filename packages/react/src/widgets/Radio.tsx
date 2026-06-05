import type { Tester } from '@servicenow/now-schema-ui-core'
import { hasOptions, hintOf, isDisabled, isReadOnly, labelOf, optionsOf } from '@servicenow/now-schema-ui-core'
import { extraHtmlAttrs } from '../components/FieldWrapper'
import { RadioGroup, RadioItem } from '../components/RadioGroup'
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
    const { extraClass, attrs } = extraHtmlAttrs(ctx.ui)
    const wrapperClass = `now-schema-form__field now-schema-form__field--radio${extraClass ? ` ${extraClass}` : ''}`

    return (
        <fieldset className={wrapperClass} data-field={ctx.name} {...(attrs as Record<string, string | number | boolean | undefined>)}>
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
            <RadioGroup
                name={ctx.name}
                value={currentValue}
                onValueChange={(v) => ctx.setValue(v)}
                required={ctx.required || undefined}
                disabled={disabled || undefined}
            >
                {options
                    .filter((opt) => opt.value !== '')
                    .map((opt) => (
                        <RadioItem key={opt.value} value={opt.value} label={opt.label} />
                    ))}
            </RadioGroup>
            {hint && <small className="now-schema-form__hint">{hint}</small>}
        </fieldset>
    )
}
