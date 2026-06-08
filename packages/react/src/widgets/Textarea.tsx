import type { JSONSchema7 } from 'json-schema'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { isDisabled, isReadOnly, placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import { Textarea } from '../components/Textarea'
import type { ReactWidget } from '../widget-types'

export const textareaTester: Tester = (schema, ui) => {
    if (schema?.type !== 'string') return false
    if (ui?.['ui:widget'] === 'textarea') return 20
    // Long strings render as a textarea by default, unless another widget was
    // explicitly requested via ui:widget.
    if (!ui?.['ui:widget'] && typeof schema.maxLength === 'number' && schema.maxLength > 255)
        return 20
    return false
}

export const textareaWidget: ReactWidget = (ctx) => {
    const s = ctx.schema as JSONSchema7
    const opts = ctx.ui?.['ui:options'] as Record<string, unknown> | undefined
    const rows = typeof opts?.rows === 'number' ? opts.rows : 4

    return (
        <FieldWrapper ctx={ctx}>
            <Textarea
                name={ctx.name}
                rows={rows}
                value={(ctx.value as string | undefined) ?? ''}
                onChange={(e) => ctx.setValue(e.target.value)}
                required={ctx.required || undefined}
                readOnly={isReadOnly(ctx) || undefined}
                disabled={isDisabled(ctx) || undefined}
                placeholder={placeholderOf(ctx)}
                maxLength={typeof s.maxLength === 'number' ? s.maxLength : undefined}
                minLength={typeof s.minLength === 'number' ? s.minLength : undefined}
            />
        </FieldWrapper>
    )
}
