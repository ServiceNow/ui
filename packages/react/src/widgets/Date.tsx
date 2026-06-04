import type { Tester } from '@servicenow/now-schema-ui-core'
import { isDisabled, isReadOnly, placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { ReactWidget } from '../widget-types'

export const dateTester: Tester = (schema) =>
    schema?.type === 'string' && schema?.format === 'date' ? 10 : false

export const dateWidget: ReactWidget = (ctx) => (
    <FieldWrapper ctx={ctx}>
        <input
            type="date"
            name={ctx.name}
            className="now-schema-form__input"
            value={(ctx.value as string | undefined) ?? ''}
            onChange={(e) => ctx.setValue(e.target.value || undefined)}
            required={ctx.required || undefined}
            readOnly={isReadOnly(ctx) || undefined}
            disabled={isDisabled(ctx) || undefined}
            placeholder={placeholderOf(ctx)}
        />
    </FieldWrapper>
)
