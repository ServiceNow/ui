import { Text } from 'ink'
import { FieldWrapper } from '../components/FieldWrapper'
import type { InkWidget } from '../widget-types'

/** Read-only display for schemas no other widget claimed. Non-focusable. */
export const fallbackWidget: InkWidget = {
    focusable: () => false,
    render(ctx, { focused }) {
        const v = ctx.displayValue ?? ctx.value
        const display = v == null || v === '' ? null : String(v)
        return (
            <FieldWrapper ctx={ctx} focused={focused}>
                {display ? <Text>{display}</Text> : <Text dimColor>—</Text>}
            </FieldWrapper>
        )
    },
}
