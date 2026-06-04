import type { JSONSchema7 } from 'json-schema'
import { TextField } from '@radix-ui/themes'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { hasOptions, isDisabled, isReadOnly, placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { ReactWidget } from '../widget-types'

export const numberTester: Tester = (schema) => {
    if (!schema) return false
    if (schema.type !== 'integer' && schema.type !== 'number') return false
    if (hasOptions(schema)) return false
    return 5
}

export const numberWidget: ReactWidget = (ctx) => {
    const s = ctx.schema as JSONSchema7
    const step =
        typeof s.multipleOf === 'number'
            ? String(s.multipleOf)
            : s.type === 'integer'
              ? '1'
              : 'any'
    const v = ctx.value
    const displayValue = v == null || v === '' ? '' : String(v)

    return (
        <FieldWrapper ctx={ctx}>
            <TextField.Root
                type="number"
                name={ctx.name}
                value={displayValue}
                step={step}
                min={typeof s.minimum === 'number' ? s.minimum : undefined}
                max={typeof s.maximum === 'number' ? s.maximum : undefined}
                onChange={(e) => {
                    const raw = e.target.value
                    if (raw === '') {
                        ctx.setValue(undefined)
                        return
                    }
                    const n = s.type === 'integer' ? Number.parseInt(raw, 10) : Number.parseFloat(raw)
                    ctx.setValue(Number.isFinite(n) ? n : undefined)
                }}
                required={ctx.required || undefined}
                readOnly={isReadOnly(ctx) || undefined}
                disabled={isDisabled(ctx) || undefined}
                placeholder={placeholderOf(ctx)}
            />
        </FieldWrapper>
    )
}
