import type { JSONSchema7 } from 'json-schema'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { isDisabled, isReadOnly, placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { ReactWidget } from '../widget-types'

export const textareaTester: Tester = (schema, ui) =>
    schema?.type === 'string' && ui?.['ui:widget'] === 'textarea' ? 20 : false

export const textareaWidget: ReactWidget = (ctx) => {
    const s = ctx.schema as JSONSchema7
    const opts = ctx.ui?.['ui:options'] as Record<string, unknown> | undefined
    const rows = typeof opts?.rows === 'number' ? opts.rows : 4

    return (
        <FieldWrapper ctx={ctx}>
            <textarea
                name={ctx.name}
                className="now-schema-form__textarea"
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
