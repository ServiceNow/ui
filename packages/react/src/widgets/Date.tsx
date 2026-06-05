import type { Tester } from '@servicenow/now-schema-ui-core'
import { isDisabled, isReadOnly, placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import { Input } from '../components/Input'
import type { ReactWidget } from '../widget-types'

export const dateTester: Tester = (schema) =>
    schema?.type === 'string' && schema?.format === 'date' ? 10 : false

export const dateWidget: ReactWidget = (ctx) => (
    <FieldWrapper ctx={ctx}>
        <Input
            type="date"
            name={ctx.name}
            value={(ctx.value as string | undefined) ?? ''}
            onChange={(e) => ctx.setValue(e.target.value || undefined)}
            required={ctx.required || undefined}
            readOnly={isReadOnly(ctx) || undefined}
            disabled={isDisabled(ctx) || undefined}
            placeholder={placeholderOf(ctx)}
        />
    </FieldWrapper>
)
