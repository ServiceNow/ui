import { Box, Text } from 'ink'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { hintOf, labelOf } from '@servicenow/now-schema-ui-core'
import { fieldMarker } from '../components/FieldWrapper'
import type { InkWidget } from '../widget-types'
import { editable } from './shared'

export const booleanTester: Tester = (schema) => (schema?.type === 'boolean' ? 5 : false)

function isChecked(value: unknown): boolean {
    return value === true || value === 'true'
}

export const booleanWidget: InkWidget = {
    focusable: editable,
    handleInput(ctx, input, key) {
        if (!editable(ctx)) return
        // Space / arrows toggle; explicit y/n set. (Only routed here in edit mode.)
        if (input === ' ' || key.leftArrow || key.rightArrow || key.upArrow || key.downArrow || input === 'x') {
            ctx.setValue(!isChecked(ctx.value))
        } else if (input === 'y') {
            ctx.setValue(true)
        } else if (input === 'n') {
            ctx.setValue(false)
        }
    },
    render(ctx, { focused, active }) {
        const checked = isChecked(ctx.value)
        const hint = hintOf(ctx)
        const { pointer, color } = fieldMarker(focused, active)
        return (
            <Box flexDirection="column" marginBottom={1}>
                <Text bold color={color}>
                    {pointer}
                    <Text color={checked ? 'green' : undefined}>{checked ? '[x]' : '[ ]'}</Text> {labelOf(ctx)}
                    {ctx.required ? <Text color="red"> *</Text> : null}
                </Text>
                {hint ? (
                    <Box marginLeft={2}>
                        <Text dimColor>{hint}</Text>
                    </Box>
                ) : null}
            </Box>
        )
    },
}
