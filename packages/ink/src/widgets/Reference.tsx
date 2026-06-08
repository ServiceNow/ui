/**
 * Reference field — ServiceNow-style typeahead for the terminal.
 *
 * In table mode (a Glide table is in context) the widget is interactive: as
 * the focused user types, it runs the same server-side `referenceDataRetriever`
 * lookup the React adapter uses (honoring a leading `*` for "contains"),
 * lists matches, and stores the chosen record's sys_id while showing its
 * display value. It `capturesInput`, so ↑/↓ move through results and Enter
 * selects (Tab leaves the field).
 *
 * In schema mode (no table) it degrades to a read-only display of the
 * current value + target table, and isn't focusable.
 */

import { useEffect, useState } from 'react'
import { Box, Text, useInput, useStdin } from 'ink'
import TextInput from 'ink-text-input'
import type { JSONSchema7 } from 'json-schema'
import type { Tester } from '@servicenow/now-schema-ui-core'
import {
    getReferenceSelection,
    getReferenceTarget,
    type ReferenceOption,
} from '@servicenow/now-schema-ui-core'
import { FieldWrapper } from '../components/FieldWrapper'
import { useFormContext } from '../components/FormContext'
import { useReferenceLookup } from '../hooks/useReferenceLookup'
import type { InkWidget, InkWidgetContext } from '../widget-types'
import { valueString } from './shared'

export const referenceTester: Tester = (schema) =>
    schema && typeof schema === 'object' && 'x-snc-reference' in schema ? 50 : false

/** Interactive only when there's a Glide table to look up against. */
const isInteractive = (ctx: InkWidgetContext) => Boolean(ctx.table)

const MAX_VISIBLE = 6

export const referenceWidget: InkWidget = {
    focusable: isInteractive,
    capturesInput: isInteractive,
    render: (ctx, { focused, active }) => <ReferenceField ctx={ctx} focused={focused} active={active} />,
}

function ReferenceField({ ctx, focused, active }: { ctx: InkWidgetContext; focused: boolean; active: boolean }) {
    const { table, sysId } = ctx
    const { data } = useFormContext()
    const target = getReferenceTarget(ctx.schema as JSONSchema7)
    const interactive = Boolean(table) && Boolean(useStdin().isRawModeSupported)

    // Track the chosen record's value + display label locally so a pick
    // updates the shown text immediately. Sync from ctx on external changes
    // (mirrors the React widget).
    const initial = getReferenceSelection(ctx.value, ctx.displayValue)
    const [display, setDisplay] = useState<{ value: string; label: string }>(initial ?? { value: '', label: '' })
    useEffect(() => {
        const value = valueString(ctx)
        setDisplay((prev) => {
            if (value !== prev.value) return { value, label: ctx.displayValue || value }
            if (ctx.displayValue && prev.label === prev.value && ctx.displayValue !== prev.label) {
                return { value, label: ctx.displayValue }
            }
            return prev
        })
    }, [ctx.value, ctx.displayValue])

    const { search, setSearch, options, loading, error } = useReferenceLookup({
        table,
        field: ctx.name,
        sysId,
        schema: ctx.schema as JSONSchema7,
        // Live form values so the server evaluates this field's reference
        // qualifier against unsaved edits (e.g. a just-picked company filtering
        // the department list), not only the saved record.
        formData: data,
    })

    const [highlight, setHighlight] = useState(0)
    useEffect(() => {
        setHighlight(0)
    }, [options])

    const select = (opt: ReferenceOption) => {
        setDisplay({ value: opt.value, label: opt.label })
        ctx.setValue(opt.value)
        // Persist the label at the form level so it survives this field
        // scrolling out of the viewport and remounting.
        ctx.setDisplayValue?.(opt.label)
        setSearch('')
    }

    useInput(
        (_input, key) => {
            if (key.downArrow) setHighlight((h) => Math.min(options.length - 1, h + 1))
            else if (key.upArrow) setHighlight((h) => Math.max(0, h - 1))
            else if (key.return) {
                const opt = options[highlight]
                if (opt) select(opt)
            }
        },
        { isActive: active && interactive }
    )

    const targetHint = target ? (
        <Text dimColor>
            {'  ref: '}
            {target.table}
            {target.displayField ? `.${target.displayField}` : ''}
        </Text>
    ) : null

    // Read-only display: schema mode, or no interactive TTY.
    if (!interactive) {
        return (
            <FieldWrapper ctx={ctx} focused={focused} active={active}>
                <Text>
                    {display.label ? display.label : <Text dimColor>—</Text>}
                    {targetHint}
                </Text>
            </FieldWrapper>
        )
    }

    const trimmed = search.trim()
    // Window the option list around the highlight so it never floods the screen.
    const start = Math.min(Math.max(0, highlight - 2), Math.max(0, options.length - MAX_VISIBLE))
    const visible = options.slice(start, start + MAX_VISIBLE)

    return (
        <FieldWrapper ctx={ctx} focused={focused} active={active}>
            <Box flexDirection="column">
                <Text>
                    {display.label ? display.label : <Text dimColor>(none)</Text>}
                    {targetHint}
                    {focused && !active ? <Text dimColor>{'  — Enter to search'}</Text> : null}
                </Text>
                {active ? (
                    <Box flexDirection="column">
                        <Box>
                            <Text dimColor>search ▸ </Text>
                            <TextInput value={search} onChange={setSearch} focus showCursor placeholder="type to search…" />
                        </Box>
                        {loading ? <Text dimColor> searching…</Text> : null}
                        {error ? <Text color="red"> {error}</Text> : null}
                        {!loading && !error && trimmed === '' ? (
                            <Text dimColor> ↑/↓ choose · ⏎ select · Esc to leave</Text>
                        ) : null}
                        {!loading && !error && trimmed !== '' && options.length === 0 ? (
                            <Text dimColor> no matches</Text>
                        ) : null}
                        {visible.map((opt, i) => {
                            const idx = start + i
                            const selected = idx === highlight
                            return (
                                <Text key={opt.value || idx} color={selected ? 'green' : undefined}>
                                    {selected ? ' ❯ ' : '   '}
                                    {opt.label}
                                </Text>
                            )
                        })}
                    </Box>
                ) : null}
            </Box>
        </FieldWrapper>
    )
}
