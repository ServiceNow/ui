import { TextField } from '@radix-ui/themes'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { isDisabled, isReadOnly, placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { ReactWidget } from '../widget-types'

export const passwordTester: Tester = (schema, ui) =>
    schema?.type === 'string' && ui?.['ui:widget'] === 'password' ? 20 : false

export const passwordWidget: ReactWidget = (ctx) => (
    <FieldWrapper ctx={ctx}>
        <TextField.Root
            type="password"
            name={ctx.name}
            autoComplete="new-password"
            value={(ctx.value as string | undefined) ?? ''}
            onChange={(e) => ctx.setValue(e.target.value)}
            required={ctx.required || undefined}
            readOnly={isReadOnly(ctx) || undefined}
            disabled={isDisabled(ctx) || undefined}
            placeholder={placeholderOf(ctx)}
        />
    </FieldWrapper>
)
