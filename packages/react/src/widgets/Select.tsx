import type { Tester } from '@servicenow/now-schema-ui-core'
import { hasOptions, isDisabled, isReadOnly, optionsOf, placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { ReactWidget } from '../widget-types'

export const selectTester: Tester = (schema) => (hasOptions(schema) ? 5 : false)

export const selectWidget: ReactWidget = (ctx) => {
    const options = optionsOf(ctx.schema)
    const currentValue = ctx.value == null ? '' : String(ctx.value)
    const matched = options.some((opt) => opt.value === currentValue)

    return (
        <FieldWrapper ctx={ctx}>
            <select
                name={ctx.name}
                className="now-schema-form__select"
                value={currentValue}
                onChange={(e) => ctx.setValue(e.target.value)}
                required={ctx.required || undefined}
                disabled={isReadOnly(ctx) || isDisabled(ctx) || undefined}
                aria-placeholder={placeholderOf(ctx)}
            >
                {!matched && currentValue && (
                    <option value={currentValue}>{`${currentValue} (unmapped)`}</option>
                )}
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </FieldWrapper>
    )
}
