import { Box } from 'ink'
import TextInput from 'ink-text-input'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { InkWidget } from '../widget-types'
import { editable, valueString } from './shared'

export const textareaTester: Tester = (schema, ui) => {
    if (schema?.type !== 'string') return false
    if (ui?.['ui:widget'] === 'textarea') return 20
    // Long strings render as a textarea by default, unless another widget was
    // explicitly requested via ui:widget.
    if (!ui?.['ui:widget'] && typeof schema.maxLength === 'number' && schema.maxLength > 255)
        return 20
    return false
}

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
