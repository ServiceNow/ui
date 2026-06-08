import { Box, Text } from 'ink'
import type { JSONSchema7 } from 'json-schema'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { hasOptions, hintOf, labelOf, optionsOf, type Option } from '@servicenow/now-schema-ui-core'
import { fieldMarker } from '../components/FieldWrapper'
import type { InkWidget } from '../widget-types'
import { editable } from './shared'

export const radioTester: Tester = (schema, ui) =>
    ui?.['ui:widget'] === 'radio' && hasOptions(schema) ? 20 : false

function indexOf(options: Option[], value: unknown): number {
    const v = value == null ? '' : String(value)
    return options.findIndex((o) => o.value === v)
}

export const radioWidget: InkWidget = {
    focusable: editable,
    handleInput(ctx, input, key) {
        if (!editable(ctx)) return
        const options = optionsOf(ctx.schema as JSONSchema7)
        if (options.length === 0) return
        let i = indexOf(options, ctx.value)
        if (i < 0) i = 0
        if (key.rightArrow || key.downArrow || input === ' ') i = (i + 1) % options.length
        else if (key.leftArrow || key.upArrow) i = (i - 1 + options.length) % options.length
        else return
        ctx.setValue(options[i].value)
    },
    render(ctx, { focused, active }) {
        const options = optionsOf(ctx.schema as JSONSchema7)
        const sel = indexOf(options, ctx.value)
        const hint = hintOf(ctx)
        const { pointer, color } = fieldMarker(focused, active)
        const markColor = active ? 'green' : 'cyan'
        return (
            <Box flexDirection="column" marginBottom={1}>
                <Text bold color={color}>
                    {pointer}
                    {labelOf(ctx)}
                    {ctx.required ? <Text color="red"> *</Text> : null}
                </Text>
                <Box flexDirection="column" marginLeft={4}>
                    {options.map((opt, i) => (
                        <Text key={opt.value || i} color={(focused || active) && i === sel ? markColor : undefined}>
                            {i === sel ? '◉' : '◯'} {opt.label}
                        </Text>
                    ))}
                </Box>
                {hint ? (
                    <Box marginLeft={2}>
                        <Text dimColor>{hint}</Text>
                    </Box>
                ) : null}
            </Box>
        )
    },
}
