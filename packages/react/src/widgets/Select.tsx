import type { Tester } from '@servicenow/now-schema-ui-core'
import { hasOptions, isDisabled, isReadOnly, optionsOf, placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/Select'
import type { ReactWidget } from '../widget-types'

export const selectTester: Tester = (schema) => (hasOptions(schema) ? 5 : false)

export const selectWidget: ReactWidget = (ctx) => {
    const options = optionsOf(ctx.schema)
    const currentValue = ctx.value == null ? '' : String(ctx.value)
    const matched = options.some((opt) => opt.value === currentValue)

    return (
        <FieldWrapper ctx={ctx}>
            <Select
                name={ctx.name}
                value={currentValue}
                onValueChange={(v) => ctx.setValue(v)}
                required={ctx.required || undefined}
                disabled={isReadOnly(ctx) || isDisabled(ctx) || undefined}
            >
                <SelectTrigger>
                    <SelectValue placeholder={placeholderOf(ctx)} />
                </SelectTrigger>
                <SelectContent>
                    {/* Radix Select forbids empty-string item values; the unmatched
                     * fallback only renders when there's a (non-empty) current value. */}
                    {!matched && currentValue && (
                        <SelectItem value={currentValue}>{`${currentValue} (unmapped)`}</SelectItem>
                    )}
                    {options
                        .filter((opt) => opt.value !== '')
                        .map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                            </SelectItem>
                        ))}
                </SelectContent>
            </Select>
        </FieldWrapper>
    )
}
