import type { JSONSchema7 } from 'json-schema'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { isDisabled, isReadOnly, placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { ReactWidget } from '../widget-types'

export const stringTester: Tester = (schema) =>
    schema?.type === 'string' ? 1 : false

export const stringWidget: ReactWidget = (ctx) => {
    const s = ctx.schema as JSONSchema7
    return (
        <FieldWrapper ctx={ctx}>
            <input
                type="text"
                name={ctx.name}
                className="now-schema-form__input"
                value={(ctx.value as string | undefined) ?? ''}
                onChange={(e) => ctx.setValue(e.target.value)}
                required={ctx.required || undefined}
                readOnly={isReadOnly(ctx) || undefined}
                disabled={isDisabled(ctx) || undefined}
                placeholder={placeholderOf(ctx)}
                maxLength={typeof s.maxLength === 'number' ? s.maxLength : undefined}
                minLength={typeof s.minLength === 'number' ? s.minLength : undefined}
                pattern={typeof s.pattern === 'string' ? s.pattern : undefined}
            />
        </FieldWrapper>
    )
}
