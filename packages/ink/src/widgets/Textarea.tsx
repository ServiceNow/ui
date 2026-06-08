import { Box } from 'ink'
import TextInput from 'ink-text-input'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { InkWidget } from '../widget-types'
import { editable, valueString } from './shared'

export const textareaTester: Tester = (schema, ui) =>
    schema?.type === 'string' && ui?.['ui:widget'] === 'textarea' ? 20 : false

export const textareaWidget: InkWidget = {
    focusable: editable,
    render(ctx, { focused, active }) {
        // Terminal forms can't do true multi-line editing without a lot of
        // machinery; we wrap a single editable line in a bounded box so long
        // values read like a textarea.
        return (
            <FieldWrapper ctx={ctx} focused={focused} active={active}>
                <Box width={60}>
                    <TextInput
                        value={valueString(ctx)}
                        onChange={(v) => ctx.setValue(v)}
                        focus={active && editable(ctx)}
                        showCursor={active}
                        placeholder={placeholderOf(ctx) || ''}
                    />
                </Box>
            </FieldWrapper>
        )
    },
}
