import TextInput from 'ink-text-input'
import type { Tester } from '@servicenow/now-schema-ui-core'
import { placeholderOf } from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import type { InkWidget } from '../widget-types'
import { editable, valueString } from './shared'

export const numberTester: Tester = (schema) =>
    schema?.type === 'number' || schema?.type === 'integer' ? 5 : false

/** Keep a clean number in the data, but tolerate mid-entry strings (`-`, `1.`). */
function coerce(raw: string): unknown {
    if (raw === '') return undefined
    const num = Number(raw)
    const looksNumeric = /^-?\d*\.?\d*$/.test(raw) && raw !== '-' && raw !== '.'
    return Number.isFinite(num) && looksNumeric ? num : raw
}

export const numberWidget: InkWidget = {
    focusable: editable,
    render(ctx, { focused, active }) {
        return (
            <FieldWrapper ctx={ctx} focused={focused} active={active}>
                <TextInput
                    value={valueString(ctx)}
                    onChange={(v) => ctx.setValue(coerce(v))}
                    focus={active && editable(ctx)}
                    showCursor={active}
                    placeholder={placeholderOf(ctx) || '0'}
                />
            </FieldWrapper>
        )
    },
}
