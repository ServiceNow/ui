import TextInput from 'ink-text-input'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { InkWidget } from '../widget-types'
import { editable, valueString } from './shared'

export const passwordTester: Tester = (_schema, ui) =>
    ui?.['ui:widget'] === 'password' ? 20 : false

export const passwordWidget: InkWidget = {
    focusable: editable,
    render(ctx, { focused, active }) {
        return (
            <FieldWrapper ctx={ctx} focused={focused} active={active}>
                <TextInput
                    value={valueString(ctx)}
                    onChange={(v) => ctx.setValue(v)}
                    focus={active && editable(ctx)}
                    showCursor={active}
                    mask="•"
                    placeholder={placeholderOf(ctx) || ''}
                />
            </FieldWrapper>
        )
    },
}
