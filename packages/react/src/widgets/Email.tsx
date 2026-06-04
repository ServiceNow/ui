import type { JSONSchema7 } from 'json-schema'
import { TextField } from '@radix-ui/themes'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { isDisabled, isReadOnly, placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { ReactWidget } from '../widget-types'

export const emailTester: Tester = (schema) =>
    schema?.type === 'string' && schema?.format === 'email' ? 10 : false

export const emailWidget: ReactWidget = (ctx) => {
    const s = ctx.schema as JSONSchema7
    return (
        <FieldWrapper ctx={ctx}>
            <TextField.Root
                type="email"
                name={ctx.name}
                value={(ctx.value as string | undefined) ?? ''}
                onChange={(e) => ctx.setValue(e.target.value)}
                required={ctx.required || undefined}
                readOnly={isReadOnly(ctx) || undefined}
                disabled={isDisabled(ctx) || undefined}
                placeholder={placeholderOf(ctx)}
                maxLength={typeof s.maxLength === 'number' ? s.maxLength : undefined}
                pattern={typeof s.pattern === 'string' ? s.pattern : undefined}
            />
        </FieldWrapper>
    )
}
