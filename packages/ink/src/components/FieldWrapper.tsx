/**
 * Standard wrapper around one field, the Ink analogue of the React adapter's
 * <FieldWrapper>. Renders:
 *
 *   ❯ Label *           ← pointer shown when focused, * when required
 *     <control>
 *     hint text         ← dim, when a description is present
 *
 * Widgets that own their own label layout (boolean) can pass
 * `showLabel={false}`.
 */

import type { ReactNode } from 'react'
import { Box, Text } from 'ink'
import type { WidgetContext } from '@servicenow/now-schema-ui-core'
import { hintOf, labelOf } from '@servicenow/now-schema-ui-core'

export type FieldWrapperProps = {
    ctx: WidgetContext
    focused: boolean
    /** True while the field is being edited (Enter-activated). */
    active?: boolean
    showLabel?: boolean
    children: ReactNode
}

/** Pointer + label colour for a field's highlight / edit state. */
export function fieldMarker(focused: boolean, active: boolean): { pointer: string; color?: string } {
    if (active) return { pointer: '✎ ', color: 'green' }
    if (focused) return { pointer: '❯ ', color: 'cyan' }
    return { pointer: '  ', color: undefined }
}

export function FieldWrapper({ ctx, focused, active = false, showLabel = true, children }: FieldWrapperProps) {
    const label = labelOf(ctx)
    const hint = hintOf(ctx)
    const { pointer, color } = fieldMarker(focused, active)

    return (
        <Box flexDirection="column" marginBottom={1}>
            {showLabel && (
                <Text bold color={color}>
                    {pointer}
                    {label}
                    {ctx.required ? <Text color="red"> *</Text> : null}
                </Text>
            )}
            <Box marginLeft={2}>{children}</Box>
            {hint ? (
                <Box marginLeft={2}>
                    <Text dimColor>{hint}</Text>
                </Box>
            ) : null}
        </Box>
    )
}
